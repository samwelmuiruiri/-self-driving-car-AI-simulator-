const carCanvas = document.getElementById('carCanvas');
carCanvas.width = 200;
const networkCanvas = document.getElementById('networkCanvas');
networkCanvas.width = 280;

const carCtx = carCanvas.getContext("2d");
const networkCtx = networkCanvas.getContext("2d");

const road = new Road(carCanvas.width / 2, carCanvas.width * 0.9, 3);
const N = 100; // Generate 100 parallel AI variations 
let cars = generateCars(N);
let bestCar = cars[0];
let generation = 1;

if (localStorage.getItem("bestBrain")) {
    for (let i = 0; i < cars.length; i++) {
        cars[i].brain = JSON.parse(localStorage.getItem("bestBrain"));
        if (i !== 0) {
            NeuralNetwork.mutate(cars[i].brain, 0.15); // Mutate deviations
        }
    }
}

const traffic = [
    new Car(road.getLaneCenter(1), 100, 30, 50, "DUMMY", 2),
    new Car(road.getLaneCenter(0), -100, 30, 50, "DUMMY", 2),
    new Car(road.getLaneCenter(2), -100, 30, 50, "DUMMY", 2),
    new Car(road.getLaneCenter(1), -300, 30, 50, "DUMMY", 2),
    new Car(road.getLaneCenter(0), -500, 30, 50, "DUMMY", 2),
];

animate();

function saveBrain() {
    localStorage.setItem("bestBrain", JSON.stringify(bestCar.brain));
    alert("Saved neural layout successfully!");
}

function discardBrain() {
    localStorage.removeItem("bestBrain");
    alert("Memory flushed clear.");
}

function nextGeneration() {
    generation++;
    document.getElementById("genCount").innerText = generation;
    cars = generateCars(N);
    if (localStorage.getItem("bestBrain")) {
        for (let i = 0; i < cars.length; i++) {
            cars[i].brain = JSON.parse(localStorage.getItem("bestBrain"));
            if (i !== 0) NeuralNetwork.mutate(cars[i].brain, 0.15);
        }
    }
    bestCar = cars[0];
}

function generateCars(N) {
    const arr = [];
    for (let i = 1; i <= N; i++) {
        arr.push(new Car(road.getLaneCenter(1), 300, 30, 50, "AI"));
    }
    return arr;
}

function animate() {
    traffic.forEach(dummy => dummy.update(road.borders, []));
    cars.forEach(car => car.update(road.borders, traffic));

    // Best car fitness evaluation (car that travels furthest up)
    bestCar = cars.find(c => c.y === Math.min(...cars.map(o => o.y)));

    carCanvas.height = window.innerHeight;
    networkCanvas.height = window.innerHeight;

    carCtx.save();
    carCtx.translate(0, -bestCar.y + carCanvas.height * 0.7);

    road.draw(carCtx);
    traffic.forEach(dummy => dummy.draw(carCtx, "red"));

    carCtx.globalAlpha = 0.2;
    cars.forEach(car => car.draw(carCtx, "blue"));
    
    carCtx.globalAlpha = 1;
    bestCar.draw(carCtx, "blue", true);

    carCtx.restore();

    Visualizer.drawNetwork(networkCtx, bestCar.brain);
    requestAnimationFrame(animate);
}