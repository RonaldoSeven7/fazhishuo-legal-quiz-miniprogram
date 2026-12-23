// wx-canvas.js
// 微信小程序 Canvas 适配器

class WxCanvas {
  constructor(ctx, canvasId, isNew, canvasNode) {
    this.ctx = ctx;
    this.canvasId = canvasId;
    this.isNew = isNew;
    this.canvasNode = canvasNode;
  }

  getContext(contextType) {
    return this.ctx;
  }

  set width(width) {
    if (this.isNew && this.canvasNode) {
      this.canvasNode.width = width;
    }
  }

  get width() {
    if (this.isNew && this.canvasNode) {
      return this.canvasNode.width;
    }
    return 0;
  }

  set height(height) {
    if (this.isNew && this.canvasNode) {
      this.canvasNode.height = height;
    }
  }

  get height() {
    if (this.isNew && this.canvasNode) {
      return this.canvasNode.height;
    }
    return 0;
  }

  // 其他必要的方法
  save() {
    this.ctx.save();
  }

  restore() {
    this.ctx.restore();
  }

  beginPath() {
    this.ctx.beginPath();
  }

  closePath() {
    this.ctx.closePath();
  }

  moveTo(x, y) {
    this.ctx.moveTo(x, y);
  }

  lineTo(x, y) {
    this.ctx.lineTo(x, y);
  }

  arc(x, y, r, sAngle, eAngle, counterclockwise) {
    this.ctx.arc(x, y, r, sAngle, eAngle, counterclockwise);
  }

  rect(x, y, width, height) {
    this.ctx.rect(x, y, width, height);
  }

  fill() {
    this.ctx.fill();
  }

  stroke() {
    this.ctx.stroke();
  }

  fillStyle(style) {
    this.ctx.setFillStyle(style);
  }

  strokeStyle(style) {
    this.ctx.setStrokeStyle(style);
  }

  lineWidth(width) {
    this.ctx.setLineWidth(width);
  }

  font(font) {
    this.ctx.setFontSize(parseInt(font));
  }

  fillText(text, x, y, maxWidth) {
    this.ctx.fillText(text, x, y, maxWidth);
  }

  measureText(text) {
    return { width: this.ctx.measureText(text).width };
  }

  drawImage(image, dx, dy, dWidth, dHeight) {
    this.ctx.drawImage(image, dx, dy, dWidth, dHeight);
  }

  drawImage(image, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight) {
    this.ctx.drawImage(image, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight);
  }

  globalAlpha(alpha) {
    this.ctx.setGlobalAlpha(alpha);
  }

  globalCompositeOperation(operation) {
    this.ctx.setGlobalCompositeOperation(operation);
  }

  textAlign(align) {
    this.ctx.setTextAlign(align);
  }

  textBaseline(baseline) {
    this.ctx.setTextBaseline(baseline);
  }

  shadowColor(color) {
    // 微信小程序不支持阴影
  }

  shadowBlur(blur) {
    // 微信小程序不支持阴影
  }

  shadowOffsetX(offset) {
    // 微信小程序不支持阴影
  }

  shadowOffsetY(offset) {
    // 微信小程序不支持阴影
  }

  clip() {
    this.ctx.clip();
  }

  translate(x, y) {
    this.ctx.translate(x, y);
  }

  rotate(angle) {
    this.ctx.rotate(angle);
  }

  scale(x, y) {
    this.ctx.scale(x, y);
  }

  transform(a, b, c, d, e, f) {
    // 微信小程序不支持transform
  }

  setTransform(a, b, c, d, e, f) {
    // 微信小程序不支持setTransform
  }

  clearRect(x, y, width, height) {
    this.ctx.clearRect(x, y, width, height);
  }

  fillRect(x, y, width, height) {
    this.ctx.fillRect(x, y, width, height);
  }

  strokeRect(x, y, width, height) {
    this.ctx.strokeRect(x, y, width, height);
  }

  createLinearGradient(x0, y0, x1, y1) {
    return this.ctx.createLinearGradient(x0, y0, x1, y1);
  }

  createRadialGradient(x0, y0, r0, x1, y1, r1) {
    return this.ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  }

  createPattern(image, repetition) {
    // 微信小程序不支持createPattern
    return null;
  }

  createImageData(width, height) {
    // 微信小程序不支持createImageData
    return null;
  }

  getImageData(sx, sy, sw, sh) {
    // 微信小程序不支持getImageData
    return null;
  }

  putImageData(imageData, dx, dy) {
    // 微信小程序不支持putImageData
  }

  draw() {
    if (!this.isNew) {
      this.ctx.draw();
    }
  }
}

module.exports = WxCanvas;