module.exports = function iconPeople({ svg, x = 0, y = 0 }) {
  const icon = svg
    .append('g')
    .attr('class', 'org-chart-department-people-icon')
    .attr('transform', `translate(${x},${y})`)
    .attr('aria-hidden', 'true')
    .attr('fill', 'none')
    .attr('stroke', '#767676')
    .attr('stroke-width', 1.8)
    .attr('stroke-linecap', 'round')
    .attr('stroke-linejoin', 'round')

  icon
    .append('rect')
    .attr('width', 24)
    .attr('height', 24)
    .attr('fill', 'transparent')
    .attr('stroke', 'none')

  icon.append('circle').attr('cx', 12).attr('cy', 7.5).attr('r', 3.6)
  icon
    .append('path')
    .attr('d', 'M5 20v-2.5c0-1.7 1-2.9 2.5-3.3l1.7-.5c1.7 1.2 3.9 1.2 5.6 0l1.7.5c1.5.4 2.5 1.6 2.5 3.3V20H5z')
}
