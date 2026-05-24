// Get canvas and context
const canvas = document.getElementById('drawingCanvas');
const ctx = canvas.getContext('2d');

// Set initial canvas size to match the element
function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    // Redraw everything if needed
    redraw();
}

// Initialize
let isDrawing = false;
let lastX = 0;
let lastY = 0;
let currentTool = 'pencil';
let currentColor = '#000000';
let brushSize = 5;
let shapes = []; // Store drawn shapes for redrawing
let textMode = false;

// Load saved drawing if exists
function loadSavedDrawing() {
    const saved = localStorage.getItem('drawingApp');
    if (saved) {
        shapes = JSON.parse(saved);
        redraw();
    }
}

// Save drawing to localStorage
function saveDrawing() {
    localStorage.setItem('drawingApp', JSON.stringify(shapes));
}

// Redraw all shapes
function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    shapes.forEach(shape => {
        ctx.save();
        ctx.strokeStyle = shape.color;
        ctx.fillStyle = shape.color;
        ctx.lineWidth = shape.size;
        
        switch(shape.type) {
            case 'pencil':
                drawPencilPath(shape.points);
                break;
            case 'rectangle':
                ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
                break;
            case 'circle':
                const radius = Math.sqrt(Math.pow(shape.width, 2) + Math.pow(shape.height, 2)) / 2;
                ctx.beginPath();
                ctx.arc(shape.x + radius, shape.y + radius, radius, 0, Math.PI * 2);
                ctx.stroke();
                break;
            case 'line':
                ctx.beginPath();
                ctx.moveTo(shape.x1, shape.y1);
                ctx.lineTo(shape.x2, shape.y2);
                ctx.stroke();
                break;
            case 'text':
                ctx.font = `${shape.size}px Arial`;
                ctx.fillText(shape.text, shape.x, shape.y);
                break;
            case 'eraser':
                drawEraserPath(shape.points);
                break;
        }
        ctx.restore();
    });
}

// Draw pencil path
function drawPencilPath(points) {
    if (points.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();
}

// Draw eraser path (clears pixels)
function drawEraserPath(points) {
    if (points.length < 2) return;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    drawPencilPath(points);
    ctx.restore();
}

// Get mouse position relative to canvas
function getMousePos(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: evt.clientX - rect.left,
        y: evt.clientY - rect.top
    };
}

// Event listeners
canvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    const pos = getMousePos(e);
    lastX = pos.x;
    lastY = pos.y;
    
    if (currentTool === 'text') {
        // Handle text input
        const text = prompt('Enter text:');
        if (text) {
            shapes.push({
                type: 'text',
                x: pos.x,
                y: pos.y,
                text: text,
                color: currentColor,
                size: brushSize
            });
            redraw();
            saveDrawing();
        }
        isDrawing = false;
        return;
    }
    
    if (currentTool === 'pencil' || currentTool === 'eraser') {
        shapes.push({
            type: currentTool,
            points: [{x: pos.x, y: pos.y}],
            color: currentColor,
            size: brushSize
        });
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    const pos = getMousePos(e);
    
    if (currentTool === 'pencil' || currentTool === 'eraser') {
        const currentShape = shapes[shapes.length - 1];
        currentShape.points.push({x: pos.x, y: pos.y});
        redraw(); // Redraw all to show the latest point
        saveDrawing();
    }
});

canvas.addEventListener('mouseup', (e) => {
    if (!isDrawing) return;
    isDrawing = false;
    const pos = getMousePos(e);
    
    if (currentTool === 'rectangle') {
        shapes.push({
            type: 'rectangle',
            x: lastX,
            y: lastY,
            width: pos.x - lastX,
            height: pos.y - lastY,
            color: currentColor,
            size: brushSize
        });
    } else if (currentTool === 'circle') {
        shapes.push({
            type: 'circle',
            x: lastX,
            y: lastY,
            width: pos.x - lastX,
            height: pos.y - lastY,
            color: currentColor,
            size: brushSize
        });
    } else if (currentTool === 'line') {
        shapes.push({
            type: 'line',
            x1: lastX,
            y1: lastY,
            x2: pos.x,
            y2: pos.y,
            color: currentColor,
            size: brushSize
        });
    }
    
    redraw();
    saveDrawing();
});

// Tool selection
document.getElementById('toolSelect').addEventListener('change', (e) => {
    currentTool = e.target.value;
});

// Color selection
document.getElementById('colorPicker').addEventListener('change', (e) => {
    currentColor = e.target.value;
});

// Brush size
const brushSizeInput = document.getElementById('brushSize');
const brushSizeValue = document.getElementById('brushSizeValue');
brushSizeInput.addEventListener('input', (e) => {
    brushSize = parseInt(e.target.value);
    brushSizeValue.textContent = brushSize;
});

// Clear canvas
document.getElementById('clearBtn').addEventListener('click', () => {
    if (confirm('Are you sure you want to clear the canvas?')) {
        shapes = [];
        redraw();
        saveDrawing();
    }
});

// Save as image
document.getElementById('saveBtn').addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'drawing.png';
    link.href = canvas.toDataURL();
    link.click();
});

// Initialize
window.addEventListener('load', () => {
    resizeCanvas();
    loadSavedDrawing();
});

window.addEventListener('resize', resizeCanvas);