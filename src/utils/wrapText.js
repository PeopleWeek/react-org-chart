const d3 = require('d3')

// One way of achieving text-wrapping capability in SVG
module.exports = function wrapText(selection, width, baseline, lineStep) {
  selection.each(function() {
    const text = d3.select(this)
    const x = text.attr('x')
    const words = text.text().trim().split(/\s+/).filter(Boolean)
    text.text(null)

    let lineNumber = 0
    const appendLine = () => text
      .append('tspan')
      .style('text-anchor', 'middle')
      .attr('x', x)
      .attr('y', baseline + lineNumber++ * lineStep)

    let tspan = appendLine()
    let line = ''
    const fits = value => tspan.text(value).node().getComputedTextLength() <= width

    words.forEach(word => {
      const candidate = line ? line + ' ' + word : word
      if (fits(candidate)) {
        line = candidate
        return
      }

      if (line) {
        tspan.text(line)
        tspan = appendLine()
        line = ''
      }
      if (fits(word)) {
        line = word
        return
      }

      for (const character of Array.from(word)) {
        if (line && !fits(line + character)) {
          tspan.text(line)
          tspan = appendLine()
          line = ''
        }
        line += character
      }
      tspan.text(line)
    })

    text.classed('unedited', false)
  })
}
