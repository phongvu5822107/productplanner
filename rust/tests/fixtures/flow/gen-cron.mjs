// Chạy từ checkout có FlowDeck cũ bên cạnh ProductPlanner: node <file này>.
import {writeFileSync} from 'node:fs';
import {dayKindToCron} from '../../../../../FlowDeck/src/lib/weekdayFilter.js';
const cases=[['all',[],[0,1,2,3,4,5,6]],['weekdays',[],[1,2,3,4,5]],['weekend',[],[0,6]],['custom',['5','1','3','1'],[1,3,5]],['custom',['6','0'],[0,6]],['custom',['2'],[2]]];
const rows=cases.map(([kind,days,matches])=>({kind,days,cron:`15 9 * * ${dayKindToCron(kind,days)}`,weekdays:matches}));
writeFileSync(new URL('cron-ui.json',import.meta.url),JSON.stringify(rows,null,2)+'\n');
