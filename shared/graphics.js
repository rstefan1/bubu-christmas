import {read} from './journal.js?v=20261220-15';
import {startingProfile} from './quality.js?v=20261224-1';

export const preference=read('quality','auto');
// Automatic mode opens each level with the profile learned in earlier ones.
const learned=read('auto',{}).profile;
const automatic=!navigator.connection?.saveData&&[0,1,2].includes(learned)?learned:startingProfile(navigator);
export const profile=['0','1','2'].includes(preference)?Number(preference):automatic;
const canvas=document.querySelector('#world, #model');
export const gl=window.bubuContext(canvas,{antialias:profile>0,alpha:canvas.id==='model'});
