import {read} from './journal.js?v=20261220-15';
import {startingProfile} from './quality.js?v=20261219-6';

export const preference=read('quality','auto');
export const profile=['0','1','2'].includes(preference)?Number(preference):startingProfile(navigator);
const canvas=document.querySelector('#world, #model');
export const gl=window.bubuContext(canvas,{antialias:profile>0,alpha:canvas.id==='model'});
