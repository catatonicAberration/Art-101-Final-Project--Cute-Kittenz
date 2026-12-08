const painting = document.querySelector(".painting");
const box = document.querySelector(".middle-box");
const key = document.querySelector(".key");
const letterG = document.querySelector(".letter-g");
const door = document.querySelector(".door");
const couch = document.querySelector(".couch");
const catArm = document.querySelector(".cat-arm");
const catThought = document.querySelector(".cat-thought");
const book = document.querySelector(".book")
const openbook= document.querySelector(".openbook")
const vase = document.querySelector(".vase")
const phoneItem = document.querySelector(".phoneitem")

const KEY_GRAVITY = 1400;
const MAX_GRAVITY_STEP = 0.032;
const PAINTING_DROP_PROGRESS = [0.05, 0.1, 0.15, 1];
let keyDragOffsetX = 0;
let keyDragOffsetY = 0;
let keyVelocityY = 0;
let lastPhysicsTime = 0;
let physicsFrame = 0;
let givesPoint = true;

// --- Key Code ---

// Keep the key within the box's bounds, even if the box is resized.
function clampKeyPosition(left, top) {
  const maxLeft = Math.max(0, box.clientWidth - key.offsetWidth);
  const maxTop = Math.max(0, box.clientHeight - key.offsetHeight);
  key.style.left = `${Math.max(0, Math.min(left, maxLeft))}px`;
  key.style.top = `${Math.max(0, Math.min(top, maxTop))}px`;
}

// Gravity for key becasue it feels cooler
// i regret nothing... ok i do
function stepKeyGravity(now) {
  physicsFrame = 0;
  if (!key.classList.contains("is-revealed")
    || !key.classList.contains("is-detached")
    || key.classList.contains("is-dragging")) return;

  const elapsed = Math.min((now - lastPhysicsTime) / 1000, MAX_GRAVITY_STEP);
  lastPhysicsTime = now;
  keyVelocityY += KEY_GRAVITY * elapsed;

  const top = Number.parseFloat(key.style.top) || 0;
  const floor = Math.max(0, box.clientHeight - key.offsetHeight);
  const nextTop = top + keyVelocityY * elapsed;
  if (nextTop >= floor) {
    key.style.top = `${floor}px`;
    keyVelocityY = 0;
    return;
  }

  key.style.top = `${nextTop}px`;
  physicsFrame = window.requestAnimationFrame(stepKeyGravity);
}

function startKeyGravity() {
  if (!key.classList.contains("is-detached")
    || key.classList.contains("is-dragging")
    || physicsFrame) return;

  lastPhysicsTime = performance.now();
  physicsFrame = window.requestAnimationFrame(stepKeyGravity);
}

// Place the key behind the painting no matter the size of the box or painting. This is called once on page load and again whenever the window is resized.
// we were having issues with the key being in the wrong place when the window was resized, so this is a fix for that.
function updateKeyVisibility() {
  const paintingBounds = painting.getBoundingClientRect();
  const letterBounds = letterG.getBoundingClientRect();
  const revealed = paintingBounds.right <= letterBounds.left
    || paintingBounds.left >= letterBounds.right
    || paintingBounds.bottom <= letterBounds.top
    || paintingBounds.top >= letterBounds.bottom;
  key.classList.toggle("is-revealed", revealed);
  if (revealed && key.classList.contains("is-detached")) startKeyGravity();
}

function placeKeyBehindPainting() {
  const boxBounds = box.getBoundingClientRect();
  const paintingBounds = painting.getBoundingClientRect();
  clampKeyPosition(
    paintingBounds.left + (paintingBounds.width - key.offsetWidth) / 2 - boxBounds.left - box.clientLeft,
    paintingBounds.top + (paintingBounds.height - key.offsetHeight) / 2 - boxBounds.top - box.clientTop
  );
  letterG.style.left = `${paintingBounds.left + (paintingBounds.width - letterG.offsetWidth) / 2 - boxBounds.left - box.clientLeft}px`;
  letterG.style.top = `${paintingBounds.top + 4 - boxBounds.top - box.clientTop}px`;
}

// Reuse this check for other drop targets, such as the cat's hand for the ring. 
// trying to help make this more readable for future me and teammates
function isElementCenterInsideTarget(element, target) {
  return isElementCenterInsideBounds(element, target.getBoundingClientRect());
}

function isElementCenterInsideBounds(element, targetBounds) {
  const elementBounds = element.getBoundingClientRect();
  const centerX = elementBounds.left + elementBounds.width / 2;
  const centerY = elementBounds.top + elementBounds.height / 2;

  return centerX >= targetBounds.left
    && centerX <= targetBounds.right
    && centerY >= targetBounds.top
    && centerY <= targetBounds.bottom;
}

function getCatArmBounds() {
  const couchBounds = couch.getBoundingClientRect();
  const left = couchBounds.left + catArm.offsetLeft;
  const top = couchBounds.top + catArm.offsetTop;

  return {
    left,
    top,
    right: left + catArm.offsetWidth,
    bottom: top + catArm.offsetHeight,
  };
}

function updateCatArmHover() {
  const draggingOverCouch = key.classList.contains("is-dragging")
    && (isElementCenterInsideTarget(key, couch)
      || isElementCenterInsideBounds(key, getCatArmBounds()));
  couch.classList.toggle("is-key-hovered", draggingOverCouch);
}

function giveRingToCat() {
  key.classList.add("is-given");
  key.setAttribute("aria-hidden", "true");
  couch.classList.remove("is-key-hovered");
  couch.classList.add("has-revealed-o");
  catThought.setAttribute("aria-hidden", "false");
  points ++;
}

function openDoorWithKey() {
  key.classList.add("is-used");
  key.setAttribute("aria-label", "Ring");
  door.classList.add("is-open");
  door.setAttribute("aria-label", "Open door showing a brick wall with the letter T");
  points ++;
}

// Change keys state to detached for the G hook and start gravity when the key is dragged/clicked. This is called on pointerdown.
function startKeyDrag(event) {
  if (!key.classList.contains("is-revealed")) return;

  event.preventDefault();
  const bounds = key.getBoundingClientRect();
  keyDragOffsetX = event.clientX - bounds.left;
  keyDragOffsetY = event.clientY - bounds.top;
  key.classList.add("is-detached"); // need this so gravity isnt active until off the G hook
  key.setAttribute("aria-label", "Detached key");
  if (physicsFrame) {
    window.cancelAnimationFrame(physicsFrame);
    physicsFrame = 0;
  }
  keyVelocityY = 0;
  key.classList.add("is-dragging"); // deactives gravity and allows for dragging
  key.setPointerCapture(event.pointerId);
  updateCatArmHover();
}

// Move the key during a drag operation.
function moveKey(event) {
  if (!key.classList.contains("is-dragging")) return;

  const boxBounds = box.getBoundingClientRect();
  clampKeyPosition(
    event.clientX - boxBounds.left - box.clientLeft - keyDragOffsetX,
    event.clientY - boxBounds.top - box.clientTop - keyDragOffsetY
  );
  updateCatArmHover();
}
// End the drag operation and check if the key is over the door. If so, open the door.
function finishKeyDrag() {
  if (!key.classList.contains("is-dragging")) return;

  const ringDroppedOnCat = key.classList.contains("is-used")
    && isElementCenterInsideBounds(key, getCatArmBounds());
  key.classList.remove("is-dragging");
  updateCatArmHover();
  if (ringDroppedOnCat) {
    giveRingToCat();
    return;
  }

  if (isElementCenterInsideTarget(key, door)){
    openDoorWithKey();
  }
  startKeyGravity();
}

// Cancel the drag operation if the pointer is canceled 
function cancelKeyDrag() {
  key.classList.remove("is-dragging");
  updateCatArmHover();
  startKeyGravity();
}

// reference functions for pointer events
key.addEventListener("pointerdown", startKeyDrag);
key.addEventListener("pointermove", moveKey);
key.addEventListener("pointerup", finishKeyDrag);
key.addEventListener("pointercancel", cancelKeyDrag);

// --------End of Key Code FINALLY--------

// --- Painting Code ---

let clickCount = 0;
let fallDistance = 0;
let totalFallDistance = 0;
let fallAnimation;

painting.addEventListener("click", () => {
  if (clickCount >= PAINTING_DROP_PROGRESS.length) return;

  clickCount += 1;

  if (clickCount === 1) {
    // Measure the gap to the box's inner bottom edge once, before the painting moves.
    const paintingBounds = painting.getBoundingClientRect();
    const boxBounds = box.getBoundingClientRect();
    const boxBottom = boxBounds.bottom - Number.parseFloat(getComputedStyle(box).borderBottomWidth);
    totalFallDistance = Math.max(0, boxBottom - paintingBounds.bottom);
  }

  const startDistance = fallDistance;
  fallDistance = totalFallDistance * PAINTING_DROP_PROGRESS[clickCount - 1];
  if (clickCount == 4){
    points ++
  };

  if (fallAnimation) {
    // Stop any previous motion before starting the next click's animation.
    fallAnimation.cancel();
  }

  // These offsets make the painting wobble as it falls toward its new position.
  const jiggle = [
    { offset: 0, x: 0, rotation: 0 },
    { offset: 0.15, x: -3, rotation: -4 },
    { offset: 0.3, x: 3, rotation: 4 },
    { offset: 0.45, x: -2, rotation: -3 },
    { offset: 0.6, x: 2, rotation: 3 },
    { offset: 0.75, x: -1, rotation: -1 },
    { offset: 1, x: 0, rotation: 0 },
  ];

  const keyframes = jiggle.map(({ offset, x, rotation }) => {
    const y = startDistance + (fallDistance - startDistance) * offset;
    return {
      offset,
      transform: `translateY(${y}px) translateX(${x}px) rotate(${rotation}deg)`,
    };
  });

  const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 450;
  // Keep the destination as the base style after the combined fall-and-jiggle animation.
  painting.style.transform = `translateY(${fallDistance}px)`;
  fallAnimation = painting.animate(keyframes, { duration, easing: "ease-in-out", fill: "both" });
  fallAnimation.addEventListener("finish", updateKeyVisibility, { once: true });
});

//book hint image appear and disappear fucntions
book.addEventListener('click', function(){
  $(".openbook").css("display","block");
  //code that makes sure a point is given only the first time the book is clicked
  if (givesPoint == true) {
    points ++;
    givesPoint=false;
  }
  else {
  }
 console.log(points);
});

//this closes the book when the "open" image on screen is clicked
openbook.addEventListener('click', function(){
  $(".openbook").css("display","none");
});

//vase tips over with a click 
vase.addEventListener('click', function(){
  //vase animation
  vase.style.transform = 'rotate(90deg)';
  vase.style.top = '-5%'
  vase.style.left = '60%'
  vase.style.transition = "all 350ms";
});

//this checks if the vase has finished tipping over in order to reveal the phone item
vase.addEventListener("transitionend", function(){
  $(".phoneitem").css("display", "block");
  phoneItem.style.left = '125%';
});

//this code lets you "pick up" the phone from the environment
phoneItem.addEventListener('click', function(){
  $(".phoneitem").css("display", "none");
  $(".useable-phone").css("display", "block");
});
//--------------


placeKeyBehindPainting();
updateKeyVisibility();



// --- Phone code ---
let letterkeys = {
  key: [
    "key1",
    "key2",
    "key3",
    "key4",
    "key5",
    "key6",
    "key7",
    "key8",
    "key9"
  ],

  letter: [
    ["_"],
    ["A","B","C"],
    ["D","E","F"],
    ["G","H","I"],
    ["J","K","L"],
    ["M","N","O"],
    ["P","Q","R","S"],
    ["T","U","V"],
    ["W","X","Y","Z"],       
  ],

  //elements tied to passwords
  validcode: [
    "TEST",
    "GATO",
    "HELP"
  ],

  requiredpoints: [
    0,
    4,
    0
  ],

  flags: [
    false,
    false,
    false
  ],

  message: [
    "Wow! You found the test code! :3",
    "YOU'RE FREE!",
    "No :3"
  ]
  

};

//takes a variable and compares them with various elements in a single array to find a match
function arrayCheck(key,array){
    let length = array.length;
    let count = 0;
    while (count != length){
        console.log(array[count]);
        console.log(key);
        if (array[count] == key){
            console.log(count);
            return count;
        };
        count ++;
    };
    return -1;
};

let keyselect = -1
let space = ["_","_","_","_"];
let currentspace = 0;
let keycount = 0;
let keyid ="";
let points = 0;

$(".winimg").hide();

$(".screen").html("<p>#" + "-" + space[1] + "-" + space[2] + "-" + space[3] + "</p>");

//Controls functionality of the letter keys
$(".btn").click(function(){
  //If the key being clicked on has not been clicked immediately before, it gets the id of the key that was just clicked, and checks to see if it has letters tied to it.
  if (keyselect == -1 || keyid != this.id) {
    //Gets the id of the key and resets the active letter to the first  
    keyid = this.id;
    keycount = 0;
    //Changes the active key and inputs its first letter into the active space slot
    keyselect = arrayCheck(keyid,letterkeys.key);
    space[currentspace] = letterkeys.letter[keyselect][keycount];
    }
    //If the key being clicked has been clicked immediately before, it cycles through the active letter
  else {
    //If the key is not on its final active letter, increment the active letter upwards by 1
    if (keycount < letterkeys.letter[keyselect].length - 1) {
      keycount ++;
      console.log(keycount);
    }
        //If not, reset to the first letter
    else{
      keycount = 0;
    }
    //Record the new letter into the active space slot
    space[currentspace] = letterkeys.letter[keyselect][keycount];
  }
  //Update screen
  $(".screen").html("<p>" + space[0] + "-" + space[1] + "-" + space[2] + "-" + space[3] + "</p>");
});

//moves the active space from left to right
$(".nav-right").click(function(){
  let spacemem = "";
  //If not in the last space, increment the active space up by one
  if (currentspace < 3) {
    //Increment the active space upwards
    currentspace ++;
    //Take note of what is in the current space
    spacemem = space[currentspace];
    //Show a visual indicator by replacing what is currently in the space and updating the screen
    space[currentspace] = "#";
    keycount = 0;
    $(".screen").html("<p>" + space[0] + "-" + space[1] + "-" + space[2] + "-" + space[3] + "</p>");
    //Reinstate the space's previous inhabitant
    space[currentspace] = spacemem;
  }
  //Cycle back to the beginning otherwise
  else{
    currentspace = 0;
    spacemem = space[currentspace];
    space[currentspace] = "#";
    keycount = 0;
    $(".screen").html("<p>" + space[0] + "-" + space[1] + "-" + space[2] + "-" + space[3] + "</p>");
    space[currentspace] = spacemem;
  }
})
//Same as above but in opposite direction
$(".nav-left").click(function(){
  let spacemem = "";
  if (currentspace > 0) {
    currentspace --;
    spacemem = space[currentspace];
    space[currentspace] = "#";
    keycount = 0;
    $(".screen").html("<p>" + space[0] + "-" + space[1] + "-" + space[2] + "-" + space[3] + "</p>");
    space[currentspace] = spacemem;
  }
  else{
    currentspace = 3;
    spacemem = space[currentspace];
    space[currentspace] = "#";
    keycount = 0;
    $(".screen").html("<p>" + space[0] + "-" + space[1] + "-" + space[2] + "-" + space[3] + "</p>");
    space[currentspace] = spacemem;
  }
})

//Reset user inputs
$(".phone-icon:nth-of-type(2)").click(function(){
  currentspace = 0;
  space = ["_","_","_","_"];
  keycount = 0;
  keyselect = -1
  $(".screen").html("<p>#" + "-" + space[1] + "-" + space[2] + "-" + space[3] + "</p>");
})

//Submits user input
$(".phone-icon:nth-of-type(1)").click(function(){
  //Flattens the code into a single string and checks if it matches any valid codes
  let code = space[0] + space[1] + space[2] + space[3];
  let codeindex = arrayCheck(code,letterkeys.validcode)
  //If it matches and the user has enough points, display a message saying the code is valid and set its corresponding flag to true
  if (codeindex != -1 && points >= letterkeys.requiredpoints[codeindex] && letterkeys.flags[codeindex] == false){
    $(".screen").html("<p>"+letterkeys.message[codeindex]+"</p>");
    letterkeys.flags[codeindex] = true;
    if (codeindex == 1){
      $(".winimg").show();
      $(".winimg").css("animation-name", "appear");
      $(".winimg").css("animation-duration", "1000s");
    }
  }
  else if(points < letterkeys.requiredpoints[codeindex]){
    $(".screen").html("<p>Aren't you forgetting something?</p>");
  }
  else if(letterkeys.flags[codeindex] == true){
    $(".screen").html("<p>You tried that already.</p>");
  }
  //If not, display a message saying the code is invalid
  else {
    $(".screen").html("<p>CODE INVALID</p>");
  }
  //Reset inputs
  currentspace = 0;
  space = ["_","_","_","_"];
  keycount = 0;
  keyselect = -1
})