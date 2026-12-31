/*
 * IDB Programming: A3 — a musical instrument
 *
 * All of the code for your instrument goes in this file. It's split into sections:
 *   settings — the "fixed" parts of your program
 *   state    — the parts of your program that change over time
 *   sound    — the Tone.js instruments and effects
 *   update   — updates the state every 100ms, if necessary
 *   use      — uses the state to make sound and shapes every 100ms, if necessary
 *   controls — what happens when the player uses the pointer
 *   setup    — starts everything
 *
 * The pointer events change the state. update() and use() each run every
 * 100ms, in a loop:
 *   1. update: change the state, e.g. based on time or on the pointer's movement
 *   2. use:    make sound and move shapes, based on the state
 *
 * Shapes come from shape.js: createShape() makes one, and its methods
 * (setPosition, setSize, setColour ...) change it.
 *
 * Tone.js documentation: https://tonejs.github.io/docs/15.1.22/
 */

import { createShape } from "./shape.js";

// ---------- Settings ----------
// Settings variables should contain all of the "fixed" parts of your programs
// For example: which notes you can play, how fast things move, the tempo.
const notes = ["C", "D", "E", "F", "G", "A", "B"];
const lowOctave = 1;
const highOctave = 7;
const size = 60;
const gap = 30;
//constant variable, they do not change at any point

// ---------- State ----------
// State variables are the parts of your program that change over time.
// For example: where the pointer is, how fast it's moving, or whether a drone is on.
const shapes = [];
let lastX = 0;
let lastY = 0;
let lastTime = 0;
let speeds = [];
let detune = [];
let octave = [];
//changing variables, change depending on whats happening

// ---------- Sound ----------
// Make the instruments and plug them into the speakers.
const synth = new Tone.PolySynth(Tone.Synth).toDestination(); // can play several notes at once

// ---------- Update ----------
// Update the state. This is called every 100ms.
function update() {
  setTimeout(update, 100); // call update() again in 100 milliseconds
}

// ---------- Use ----------
// Use the state to make sound and move shapes. This is called every 100ms.
function use() {
  setTimeout(use, 100); // call use() again in 100 milliseconds
}

// ---------- Controls (Event Handlers) ----------
// Runs every time the pointer goes down: a click, a tap or a pen touch.
function startSound(event) {
  Tone.start(); // browsers only allow sound after the player has pressed something
}

function pointerMove(event) {
  let normX = event.clientX / window.innerWidth; //makes position of mouse in px -> fraction of screen
  let now = Date.now(); //now variable is set to change. updates every 100ms, gives current time in ms, gives huge number.

  let distance = Math.abs(normX - lastX); //gives absolute (exact) value for distance
  let seconds = (now - lastTime) / 1000; //time since previous move, this is subracted so a huge number isn't in code
  let speed = distance / seconds; //calculates speed

  lastX = normX; //varables are updated
  lastTime = now; //Last time is now "now"

  console.log("speed", speed); //logs in consol, says speed, then gives speed
  console.log(event.clientX / window.innerWidth); //logs normX

  let detuneAmount = Math.min(speed * 300, 1200); //mathmin stops semitone from exceeding 1200cents. when speed=1 instument detuned to one semitone
  synth.set({ detune: detuneAmount }); //sets synth to detune based on detune amount

  console.log("detune", detuneAmount); //logs detune value in consol
}

function octaveFor(x) {
  //the function is a "keyword" this tells Java the funtion is defined here. octaveFor is the function name. (x) is the parameter, this makes it so that any value in this parameter can run through the function.
  const fraction = x / (window.innerWidth - size); //defines the fraction the scrren the pointer is at based on circles left edge, pixles of screen and size of circle.
  const zoneCount = highOctave - lowOctave + 1; //calculates how many zones there are based on number of ocatves. 1 is added because there are 7 octaves not 6. 7 isn't just written because if I want to change the number of octaves I would need to change this line too, it makes editting easier.
  const zone = Math.min(Math.floor(fraction * zoneCount), zoneCount - 1);
  //frac*zoneC streches fraction across 7 zones. Mathfloor rounds the value of this calc down since 3.5 octave doesn't exist.
  //Math.min choses the smaller of two numbers, this is if the pointer is right at the edge of a zone
  // zoneCount - 1 is included because zone goes up to 6 even tho there are 7 zones (0 is included). so this just keeps the octaves within the zone range
  return lowOctave + zone;
}
// ---------- Setup ----------
// Setup is run once, at the start of the program. It sets everything up for us!
function setup() {
  update(); // start the update loop
  use(); // start the use loop

  const columnHeight = notes.length * size + (notes.length - 1) * gap; //how many pixels the column takes up
  const startY = window.innerHeight / 2 - columnHeight / 2; //makes the center of the collumn fall at the center of the window. StartY=100, ballC is 100px from screen edge
  const homeX = window.innerWidth / 2 - size / 2; //makes it so the balls home is at the center

  for (let i = 0; i < notes.length; i++) {
    //creates 7 conditionals, one for each circle
    const s = createShape(); //stores create shape into s
    s.setSize(size);
    s.setRoundedness(1);
    s.setColour(0, 80, 50);
    // creates 7 balls as 7 balls are created in conditional

    const homeX = window.innerWidth / 2 - size / 2; //sets constant home for each ball on x
    const y = startY + i * (size + gap); //creates y position for each ball based on what number it's assigned to
    s.setPositionPixels(homeX, y); //sets position of circles

    s.element.style.cursor = "grab"; //changes pointer icon to grab icon

    let dragging = false;
    let grabOffset = 0;
    let currentOctave = 4;

    s.element.addEventListener("pointerdown", (event) => {
      //runs code when pointerdown on element
      dragging = true; //makes dragging true when pointerdown
      grabOffset = event.clientX - s.x; //graboffset is the difference between placed grabbed in circle and the edge of circle
      s.element.setPointerCapture(event.pointerId); //pointer remains in circle no matter how fast it goes

      s.setColour(200, 80, 50); //changes color of object when pressed

      currentOctave = octaveFor(s.x); //current ocatve is the octave for shapes x position
      console.log("octave", currentOctave); //logs into console. can be seen but you need to scroll up
      synth.triggerAttack(notes[i] + currentOctave); //right note sound with current ocatve
    });

    s.element.addEventListener("pointermove", (event) => {
      if (!dragging) return; //when not dragging function is ended

      let newX = event.clientX - grabOffset; //newX is where edge of shape is
      newX = Math.max(0, Math.min(newX, window.innerWidth - size)); //updates after every move
      s.setPositionPixels(newX, y); //new position of circle as long as pointer down

      const newOctave = octaveFor(newX);
      if (newOctave !== currentOctave) {
        synth.triggerRelease(notes[i] + currentOctave); //stop old note
        currentOctave = newOctave; //make last octave (currentOctave) equal to newOctave
        console.log("octave", currentOctave); //logs into consol
        synth.triggerAttack(notes[i] + currentOctave); //play new note
      }
    });

    function release() {
      if (!dragging) return; //automatically ends all other functions
      dragging = false;

      synth.triggerRelease(notes[i] + currentOctave); //ends sound
      s.setColour(0, 80, 50); //resets color to normal

      s.element.style.transition = "translate 0.3s ease-out"; //smooth ease out transition
      s.setPositionPixels(homeX, y); //sends circles back to original zone
    }

    s.element.addEventListener("pointerup", release);
    s.element.addEventListener("pointercancel", release);

    shapes.push(s);
  }
  //pointermove

  window.addEventListener("pointermove", pointerMove);
  window.addEventListener("pointerdown", startSound);

  // Example: a shape near the middle of the window. Replace it with your own.

  // Put your event listener code here
  // window.addEventListener("pointerdown", startSound);
  //shape.element.addEventListener("pointerenter", pointerEnter);
  //shape.element.addEventListener("pointerleave", pointerLeave);
}

setup(); // Always remember to call setup()!
