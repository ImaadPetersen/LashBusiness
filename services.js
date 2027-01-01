// Edit services here. Prices (ZAR) and durations (minutes) are EXAMPLES: replace them.
const SERVICES = [
  ['Classic lashes','Full sets','One extension per natural lash for soft definition.',450,120],
  ['Hybrid lashes','Full sets','Classic and volume mixed for light texture.',550,135],
  ['Volume lashes','Full sets','Fine handmade fans for a fuller look.',650,150],
  ['Mega volume lashes','Full sets','Dense ultra-fine fans for maximum drama.',750,180],
  ['Wispy lashes','Full sets','Feathery spikes of varied length.',650,150],
  ['Wet-look lashes','Full sets','Glossy, closed fans with a just-swum finish.',600,135],
  ['Classic infill','Infills','Refresh a classic set.',280,60],
  ['Hybrid infill','Infills','Refresh a hybrid set.',330,75],
  ['Volume infill','Infills','Refresh a volume set.',380,90],
  ['Mega volume infill','Infills','Refresh a mega volume set.',450,105],
  ['Two-week infill','Infills','A quick top-up within two weeks.',300,60],
  ['Three-week infill','Infills','A fuller top-up within three weeks.',400,90],
  ['Lash removal','Other','Gentle professional removal.',120,30],
  ['Lash lift','Other','A lasting curl for your natural lashes.',350,60],
  ['Lash bath','Other','A thorough cleanse for lashes and lids.',80,15],
  ['Lash tint','Other','Additional treatment: darkens natural lashes.',120,20]
].map(([name,category,description,price,minutes]) => ({name,category,description,price,minutes}));
