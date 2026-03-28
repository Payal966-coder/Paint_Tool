let startX, startY, currentShape = null, selectedTool = "brush";
let shapeCounter = 0;
let history = [];

// Tool Selection
$(".tool-btn").click(function() {
    $(".tool-btn").removeClass("active");
    $(this).addClass("active");
    selectedTool = $(this).attr("id");
});

$("#canvas-area").on("mousedown touchstart", function(e) {
    let offset = $(this).offset();
    let pageX = e.type.includes("touch") ? e.originalEvent.touches[0].pageX : e.pageX;
    let pageY = e.type.includes("touch") ? e.originalEvent.touches[0].pageY : e.pageY;
    
    startX = pageX - offset.left;
    startY = pageY - offset.top;

    if (selectedTool !== "brush" && selectedTool !== "eraser") {
        shapeCounter++;
        let className = selectedTool.replace("-fill", "");
        $(this).append(`<div id="shape-${shapeCounter}" class="${className}"></div>`);
        currentShape = $(`#shape-${shapeCounter}`);
        history.push(currentShape);
    }
});

$("#canvas-area").on("mousemove touchmove", function(e) {
    let offset = $(this).offset();
    let pageX = e.type.includes("touch") ? e.originalEvent.touches[0].pageX : e.pageX;
    let pageY = e.type.includes("touch") ? e.originalEvent.touches[0].pageY : e.pageY;
    let currX = pageX - offset.left;
    let currY = pageY - offset.top;

    let color = $("#color-picker").val();
    let thick = $("#thickness").val();

    if (selectedTool === "brush" || selectedTool === "eraser") {
        if (e.buttons !== 1 && e.type !== "touchmove") return;
        let drawColor = (selectedTool === "eraser") ? "#ffffff" : color;
        $(this).append(`<div class="brush-dot" style="left:${currX}px; top:${currY}px; width:${thick}px; height:${thick}px; background:${drawColor};"></div>`);
        return;
    }

    if (!currentShape) return;
    e.preventDefault();

    let w = Math.abs(currX - startX);
    let h = Math.abs(currY - startY);
    let l = Math.min(currX, startX);
    let t = Math.min(currY, startY);

    if (selectedTool === "line") {
        let angle = Math.atan2(currY - startY, currX - startX) * 180 / Math.PI;
        let dist = Math.sqrt(w*w + h*h);
        currentShape.css({
            width: dist, transform: `rotate(${angle}deg)`,
            borderTop: `${thick}px solid ${color}`, left: startX, top: startY
        });
    } else {
        let isFill = selectedTool.includes("-fill") || !["circle", "square"].includes(selectedTool);
        currentShape.css({
            width: w, height: h, left: l, top: t,
            background: isFill ? color : "transparent",
            border: isFill ? "none" : `${thick}px solid ${color}`
        });
    }
});

$(document).on("mouseup touchend", () => { currentShape = null; });

// Undo
$("#undo").click(() => { history.pop()?.remove(); });

// Clear
$("#clear-canvas").click(() => { $("#canvas-area").empty(); history = []; });

// Export as Image
$("#download").click(function() {
    html2canvas(document.querySelector("#canvas-area")).then(canvas => {
        let link = document.createElement('a');
        link.download = 'my-drawing.png';
        link.href = canvas.toDataURL();
        link.click();
    });
});