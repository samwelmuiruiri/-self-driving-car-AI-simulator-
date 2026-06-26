class NeuralNetwork {
    constructor(neuronCounts) {
        this.levels = [];
        for (let i = 0; i < neuronCounts.length - 1; i++) {
            this.levels.push(new Level(neuronCounts[i], neuronCounts[i + 1]));
        }
    }

    static feedForward(givenInputs, network) {
        let outputs = Level.feedForward(givenInputs, network.levels[0]);
        for (let i = 1; i < network.levels.length; i++) {
            outputs = Level.feedForward(outputs, network.levels[i]);
        }
        return outputs;
    }

    static mutate(network, amount = 1) {
        network.levels.forEach(level => {
            for (let i = 0; i < level.biases.length; i++) {
                level.biases[i] = lerp(level.biases[i], Math.random() * 2 - 1, amount);
            }
            for (let i = 0; i < level.weights.length; i++) {
                for (let j = 0; j < level.weights[i].length; j++) {
                    level.weights[i][j] = lerp(level.weights[i][j], Math.random() * 2 - 1, amount);
                }
            }
        });
    }
}

class Level {
    constructor(inputCount, outputCount) {
        this.inputs = new Array(inputCount);
        this.outputs = new Array(outputCount);
        this.biases = new Array(outputCount);

        this.weights = [];
        for (let i = 0; i < inputCount; i++) {
            this.weights[i] = new Array(outputCount);
        }

        Level.#randomize(this);
    }

    static #randomize(level) {
        for (let i = 0; i < level.inputs.length; i++) {
            for (let j = 0; j < level.outputs.length; j++) {
                level.weights[i][j] = Math.random() * 2 - 1;
            }
        }
        for (let i = 0; i < level.biases.length; i++) {
            level.biases[i] = Math.random() * 2 - 1;
        }
    }

    static feedForward(givenInputs, level) {
        for (let i = 0; i < level.inputs.length; i++) {
            level.inputs[i] = givenInputs[i];
        }

        for (let i = 0; i < level.outputs.length; i++) {
            let sum = 0;
            for (let j = 0; j < level.inputs.length; j++) {
                sum += level.inputs[j] * level.weights[j][i];
            }

            level.outputs[i] = sum > level.biases[i] ? 1 : 0;
        }
        return level.outputs;
    }
}

// Global Mathematical Helper Functions
function lerp(A, B, t) { 
    return A + (B - A) * t; 
}

function getIntersection(A, B, C, D) {
    const tTop = (D.x - C.x) * (A.y - C.y) - (D.y - C.y) * (A.x - C.x);
    const uTop = (C.y - A.y) * (A.x - B.x) - (C.x - A.x) * (A.y - B.y);
    const bottom = (D.y - C.y) * (B.x - A.x) - (D.x - C.x) * (B.y - A.y);

    if (bottom !== 0) {
        const t = tTop / bottom;
        const u = uTop / bottom;
        if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
            return {
                x: lerp(A.x, B.x, t),
                y: lerp(A.y, B.y, t),
                offset: t
            };
        }
    }
    return null;
}

function polysIntersect(poly1, poly2) {
    for (let i = 0; i < poly1.length; i++) {
        for (let j = 0; j < poly2.length; j++) {
            const touch = getIntersection(
                poly1[i], poly1[(i + 1) % poly1.length],
                poly2[j], poly2[(j + 1) % poly2.length]
            );
            if (touch) return true;
        }
    }
    return false;
}

// Visualizer Engine Class
class Visualizer {
    static drawNetwork(ctx, network) {
        const margin = 50;
        const left = margin;
        const top = margin;
        const width = ctx.canvas.width - margin * 2;
        const height = ctx.canvas.height - margin * 2;

        const levelHeight = height / network.levels.length;

        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        for (let i = network.levels.length - 1; i >= 0; i--) {
            const levelTop = top + lerp(
                height - levelHeight,
                0,
                network.levels.length === 1 ? 0.5 : i / (network.levels.length - 1)
            );
            
            Visualizer.drawLevel(ctx, network.levels[i], levelTop, levelHeight,
                i === network.levels.length - 1 ? ['🡉', '🡈', '🡊', '🡋'] : []
            );
        }
    }

    static drawLevel(ctx, level, top, height, outputLabels) {
        const left = 50;
        const width = ctx.canvas.width - 100;
        const { inputs, outputs, weights, biases } = level;

        // Draw weights connections
        for (let i = 0; i < inputs.length; i++) {
            for (let j = 0; j < outputs.length; j++) {
                ctx.beginPath();
                ctx.moveTo(Visualizer.#getNodeX(inputs, i, left, width), top + height);
                ctx.lineTo(Visualizer.#getNodeX(outputs, j, left, width), top);
                ctx.lineWidth = 2;
                ctx.strokeStyle = weights[i][j] > 0 ? "rgba(0,100,255,0.4)" : "rgba(255,0,0,0.4)";
                ctx.stroke();
            }
        }

        // Draw input layer nodes
        for (let i = 0; i < inputs.length; i++) {
            const x = Visualizer.#getNodeX(inputs, i, left, width);
            ctx.beginPath();
            ctx.arc(x, top + height, 18, 0, Math.PI * 2);
            ctx.fillStyle = inputs[i] ? "#fff" : "#111";
            ctx.fill();
            ctx.strokeStyle = "white";
            ctx.stroke();
        }

        // Draw output layer nodes
        for (let j = 0; j < outputs.length; j++) {
            const x = Visualizer.#getNodeX(outputs, j, left, width);
            ctx.beginPath();
            ctx.arc(x, top, 18, 0, Math.PI * 2);
            ctx.fillStyle = outputs[j] ? "#fff" : "#111";
            ctx.fill();

            ctx.beginPath();
            ctx.arc(x, top, 18 * 0.6, 0, Math.PI * 2);
            ctx.strokeStyle = biases[j] > 0 ? "blue" : "red";
            ctx.stroke();

            if (outputLabels[j]) {
                ctx.beginPath();
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillStyle = outputs[j] ? "black" : "white";
                ctx.font = "16px Arial";
                ctx.fillText(outputLabels[j], x, top);
            }
        }
    }

    static #getNodeX(nodes, index, left, width) {
        return left + lerp(0, width, nodes.length === 1 ? 0.5 : index / (nodes.length - 1));
    }
}