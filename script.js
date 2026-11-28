const images = ['res/hill.jpg', 'res/forest1.jpg', 'res/forest2.jpg', 'res/plain.jpg', "res/unknown.jpg", "res/dead.jpg"];
var zone = 0;
var previousZone = zone;
var zones = [
	["hills", images[0], 0],
	["thin forest", images[1], 2],
	["forest", images[2], 1],
	["plains", images[3], 0],
	["???", images[4], 3]
];
var fallbackZone = 4
var arrivals = [
	"You arrive in the",
	"You venture deeper to the",
	"You go further and get to the",
	"You get to the",
];

var coldnesses = [
	["cold", 50, 250],
	["crisp", 25, 175],
	["fresh", 25, 100],
	["dead cold", 1000, 10000]
];

var itemTypes = [
	["Ripped", 0.25],
	["Half of", 0.5],
	["Used", 0.65],
	["Weird", 0.75],
	["Normal", 0.85],
	["New", 1],
	["Handy", 1.25],
	["Reinforced", 1.5],
	["Quality", 1.75],
	["Ultimate", 2],
	["Prototype", 2.25],
	["Military Grade", 2.75],
];

var items = [
	["Hand Warmer", 0, 500, 0],
	["Snack Bar", 10, 10, 0],
	["Chocolate Bar", 20, 40, 0],
	["MRE", 60, 200, 0],
	["Fire Starter", 0, 1500, 0],
	["Potion", 5, 40, 0],
	["Campfire", 0, 2500, 0],
	["Soda", 10, 100, 0],
	["Scarf", 0, 100, 10],
	["Long Sleeve", 0, 100, 30],
	["Beanie", 0, 100, 20],
	["Gloves", 0, 100, 10],
	["Winter Jacket", 0, 100, 50],
];
var coldness = 0;
var coldnessCap = 10000;
var coldnessDmg = 50;
var coldnessDmgValue = 10000;
var coldTolerance = 100;
var health = 100;
var healthCap = 100;
var moves = 0;
var isDead = false;
var unknownChance = 100;
var zoneScavanged = false;
const list = document.getElementById('scrollable-list');
const stats = document.getElementById('stats');
const mainMsg = document.getElementById('mainMessage');
const scavangeOrUse = document.getElementById('scavangeOrUse');

list.addEventListener('click', (event) => {
  if (event.target.tagName === 'LI') {
    list.querySelectorAll('li').forEach(item => item.classList.remove('selected'));
    event.target.classList.add('selected');
    const chosenText = event.target.textContent;
    const chosenHeal = event.target.dataset.heal;
    const chosenWarmth = event.target.dataset.warmth;
    const chosenColdTolerance = event.target.dataset.coldtolerance;
	useItem(chosenText, chosenHeal, chosenWarmth, chosenColdTolerance);
  }
});


images.forEach(src => {
	const img = new Image();
	img.src = src;
});

function random(a, b) {
  const min = Math.ceil(a);
  const max = Math.floor(b);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function scavange() {
	if (random(0,2) == 0) {
		if (zoneScavanged) {return;}
		zoneScavanged = true;
		let newItem = items[random(0, items.length-1)];
		console.log(newItem)
		let newerItem = [];
		if (random(0,2) == 0) {
			let newQuality = itemTypes[random(0, itemTypes.length-1)];
			newerItem[0] = newQuality[0]+" "+newItem[0];
			newerItem[1] = Math.floor(newItem[1]*newQuality[1]);
			newerItem[2] = Math.floor(newItem[2]*newQuality[1]);
			newerItem[3] = Math.floor(newItem[3]*newQuality[1]);
		}else{
			newerItem[0] = newItem[0];
			newerItem[1] = newItem[1];
			newerItem[2] = newItem[2];
			newerItem[3] = newItem[3];
		}
		updateScavangeOrUsageText(`Found ${newerItem[0]}`);
		addListItem(newerItem);
	}else {
		if (zoneScavanged) {return;}
		updateScavangeOrUsageText("Nothing found...");
	}
}

function addListItem(item) {
  let newItem = document.createElement('li');
  newItem.textContent = item[0];
  newItem.dataset.heal = item[1];
  newItem.dataset.warmth = item[2];
  newItem.dataset.coldtolerance = item[3];
  list.appendChild(newItem);
}

function useItem(chosenText,chosenHeal,chosenWarmth,chosenColdTolerance) {
    console.log('Used:', chosenText, 'Heal:', chosenHeal, 'Warmed:', chosenWarmth, 'New Tolerance:', chosenColdTolerance);
	if (health + chosenHeal >= healthCap) {health = healthCap;} else {health += chosenHeal;}
	if (coldness - chosenWarmth < 0) {coldness = 0;} else {coldness -= chosenWarmth;}
	coldTolerance = 100-chosenColdTolerance;
	updateScavangeOrUsageText(`Used ${chosenText}, healed:${chosenHeal}, warmed up:${chosenWarmth}, new cold tolerance: ${chosenColdTolerance}`);
	removeSelectedItem()
	updateStats();
}

function removeSelectedItem() {
  const selectedItem = list.querySelector('li.selected');
  
  if (selectedItem) {
    selectedItem.remove();
  }
}

function updateMainMessage() {
	if (isDead){
		mainMsg.textContent = `Everything is silent`;
	}
	else{
		let randomArrival = random(0, arrivals.length-1);
		mainMsg.textContent = `${arrivals[randomArrival]} ${zones[zone][0]}. It feels ${coldnesses[zones[zone][2]][0]}`;
	}
}

function updateStats() {
	if (isDead){
		stats.textContent = `Days Survived:${moves}/Health:None/Cold Tolerance:${100-coldTolerance}/NoneColdness:Deadly`;
	}else{	
		stats.textContent = `Days:${moves}/Health:${health}/Cold Tolerance:${100-coldTolerance}/Coldness:${coldness}`;
	}
}

function updateScavangeOrUsageText(text) {
	if (isDead){
		scavangeOrUse.textContent = '...';
	}else{	
		scavangeOrUse.textContent = text;
	}
}


function toggleList() {
    list.classList.toggle('hidden');
}

function changeBackground() {
	if (isDead){
		document.documentElement.style.setProperty('--bg-image', `url(${images[5]})`);
	}
	else{
		document.documentElement.style.setProperty('--bg-image', `url(${zones[zone][1]})`);
	}
}

function move() {
	if (!isDead) {
		let newZone = random(0, zones.length-2);
		zoneScavanged = false;
		let newColdness = Math.floor(random(coldnesses[zones[previousZone][2]][1],coldnesses[zones[previousZone][2]][2])*(coldTolerance/100));
		if (random(0, unknownChance-coldness/100) == 0) {
			zone = fallbackZone;
		}else{zone = newZone;}
		previousZone = zone;
		++moves;
		if (coldness + newColdness >= coldnessCap) {coldness = coldnessCap;} else {coldness += newColdness;}
		if (coldness === coldnessDmgValue) {health -= coldnessDmg;}
		if (health <= 0) {
			health = 0;
			isDead = true;
		}
		updateScavangeOrUsageText('');
		changeBackground();
		updateMainMessage();
		updateStats();
	}
}

move();
toggleList();
updateMainMessage();
