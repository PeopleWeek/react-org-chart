module.exports = function loadingSpinner(selection, options) {
  const { className, x, y, color, label, radius = 7 } = options

  selection
    .append('g')
    .attr('class', className)
    .attr('role', 'status')
    .attr('aria-label', label)
    .style('pointer-events', 'none')
    .append('circle')
    .attr('cx', x)
    .attr('cy', y)
    .attr('r', radius)
    .attr('fill', 'none')
    .attr('stroke', color)
    .attr('stroke-width', 2.5)
    .attr('stroke-linecap', 'round')
    .attr('stroke-dasharray', '28 16')
    .append('animateTransform')
    .attr('attributeName', 'transform')
    .attr('type', 'rotate')
    .attr('from', `0 ${x} ${y}`)
    .attr('to', `360 ${x} ${y}`)
    .attr('dur', '0.8s')
    .attr('repeatCount', 'indefinite')
}
