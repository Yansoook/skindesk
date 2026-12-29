import test from 'node:test';
import assert from 'node:assert/strict';
import {opensDrawer} from '../src/gestures.js';
test('Свайп с правого края влево открывает панель',()=>assert.equal(opensDrawer({x:370,y:220},{x:230,y:230},390,300),true));
test('Вертикальная прокрутка не открывает панель',()=>assert.equal(opensDrawer({x:370,y:220},{x:230,y:400},390,300),false));
test('Короткое движение, противоположное направление и медленный жест игнорируются',()=>{assert.equal(opensDrawer({x:370,y:220},{x:320,y:230},390,300),false);assert.equal(opensDrawer({x:200,y:220},{x:370,y:230},390,300),false);assert.equal(opensDrawer({x:370,y:220},{x:230,y:230},390,1200),false);});
