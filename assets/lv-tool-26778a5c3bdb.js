(() => {
  const form = document.querySelector('form[data-lv-tool]');
  if (!form) return;
  const result = form.querySelector('[role=status]');
  const read = key => form.elements.namedItem(key);
  const val = key => read(key).value;
  const check = key => read(key).checked;
  const number = key => Number(val(key));
  const fmt = (x,n=2) => x.toLocaleString('en-US',{maximumFractionDigits:n});
  const money = x => x.toLocaleString('en-US',{style:'currency',currency:'USD'});
  const report = (heading, body) => {const strong=document.createElement('strong');strong.textContent=heading;result.replaceChildren(strong,document.createElement('br'),document.createTextNode(body));result.hidden=false;};
  const ensure = (x,min,max=1e9) => Number.isFinite(x) && x >= min && x <= max;
  const rateFor = gal => !val('rate') ? '' : ` At the entered rate, that volume would cost ${money(gal*number('rate')/1000)} for water only.`;
  form.addEventListener('reset',()=>{result.hidden=true; result.replaceChildren();});
  form.addEventListener('input',()=>{if(!result.hidden){result.hidden=true;result.replaceChildren();}});
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const mode=form.dataset.lvTool;
    if ((mode==='meter'||mode==='cost') && val('rate') && !ensure(number('rate'),0,10000)) {report('Check the rate.','Enter a nonnegative water rate per 1,000 US gallons from the relevant provider.');return;}
    if (mode==='meter') {
      const first=number('first'), second=number('second'), hours=number('hours');
      if(!ensure(first,0)||!ensure(second,0)||!ensure(hours,.01,8760)||second<first){report('Check the readings.','Use both readings from the same meter, in time order, and enter a positive time interval.');return;}
      const total=(second-first)*(val('units')==='ft3'?7.4805:1);
      if(total===0){report('No measured change.','No measurable water passed during the entered interval. This does not rule out an intermittent leak.');return;}
      report(`${fmt(total/hours,3)} US gallons per hour on average`,`${fmt(total,3)} US gallons were measured over ${fmt(hours)} hours. That does not identify which part of the system used the water.`+rateFor(total));
    }
    if (mode==='cost') {
      const flow=number('flow'), hours=number('hours'), days=number('days');
      if(!ensure(flow,0,1000000)||!ensure(hours,.01,24)||!ensure(days,1,36500)||!Number.isInteger(days)){report('Check your inputs.','Enter a nonnegative flow, up to 24 hours per day, and a positive whole number of days.');return;}
      const total=flow*hours*days;
      report(`${fmt(total,3)} US gallons over ${fmt(days,0)} days`, `${fmt(flow*hours,3)} US gallons per day at the hours and rate of flow entered. This assumes the same pattern each day.`+rateFor(total));
    }
    if (mode==='tub') {
      const tub=number('tub'), container=number('container'), hours=number('hours'), area=number('area');
      if(!ensure(tub,0,120)||!ensure(container,0,120)||!ensure(hours,.01,720)||(val('area')&&!ensure(area,.01,1000000))){report('Check your measurements.','Use nonnegative drops and a positive interval. Leave surface area blank if you do not know it.');return;}
      const diff=tub-container;
      let extra=val('area') && diff>0 ? ` At the entered surface area, this level difference is about ${fmt(area*diff*7.4805/12,2)} US gallons over the test interval.` : '';
      if (diff===0) {report('The two measured drops match.','This comparison did not show a level difference. It does not rule out a leak.');return;}
      report(diff>0?`Tub dropped ${fmt(diff,3)} inches more.`:`Container dropped ${fmt(-diff,3)} inches more.`,`That is the difference over ${fmt(hours)} hours, not a diagnosis. Weather, refill, splashing and other conditions can change it.`+extra);
    }
    if (mode==='slab') {
      const data=[['meter','meter movement'],['sound','running-water sound'],['warm','unexpected floor warmth'],['wet','damp or spreading area'],['use','timing after fixture use'],['weather','timing after rain or snowmelt']];
      const observations=data.filter(a=>check(a[0])).map(a=>a[1]);
      if(!observations.length){report('No observations selected.','That does not rule out a leak. Record what changed, where you noticed it and when.');return;}
      const next=check('use')||check('weather')?' Tell the provider which use or weather event came first to help choose the right test.':' Note the affected room and when the signs repeat.';
      report(`${observations.length} observation${observations.length>1?'s':''} to share.`,observations.join('; ')+'.'+next+' The list does not locate a leak or tell you where to open a surface.');
    }
    if (mode==='freeze') {
      const temp=number('temp'), place=val('place');
      if(!ensure(temp,-100,150)){report('Check the forecast entry.','Enter a forecast low within the displayed Fahrenheit range.');return;}
      if(check('lost')){report('An affected faucet lost normal flow.','Check with a plumber. Do not use a flame or work near water and electrical equipment. The forecast cannot tell whether the pipe is already frozen.');return;}
      if(temp<=32&&(place==='edge'||place==='unheated'||place==='outside'||check('heat'))){report('Cold forecast and an exposure factor noted.','Keep heat reliable if safe, review the exposed route and ask a provider about protection for that pipe. The actual pipe temperature is unknown.');return;}
      if(place==='unknown'||check('heat')){report('Important conditions are unknown.','The forecast alone does not settle the question. Check pipe location and whether the affected space will stay heated.');return;}
      report('Review the exposed part of the system.',`Forecast low entered: ${fmt(temp,1)} °F. Even an indoor air forecast or thermostat does not tell you the temperature of a specific pipe.`);
    }
  });
})();
