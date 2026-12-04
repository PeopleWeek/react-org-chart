const d3 = require('d3')
const { helpers, wrapText } = require('../utils')
const renderLines = require('./renderLines')
const exportOrgChartImage = require('./exportOrgChartImage')
const onClick = require('./onClick')
const supervisorIcon = require('./components/supervisorIcon')
const iconPeople = require('./components/iconPeople')

const cardClasses = {
  name: 'org-chart-node-name org-chart-person-name',
  code: 'org-chart-department-code org-chart-node-primary-detail org-chart-person-title',
  count: 'org-chart-node-count org-chart-person-reports',
  highlight: 'org-chart-node-highlight org-chart-person-highlight',
}

const minTextGap = 2

function beginRender(config) {
  const { svg, tree, treeData, sourceNode } = config
  const nodes = tree.nodes(treeData).reverse()
  const links = tree.links(nodes)
  const parentNode = sourceNode || treeData

  config.nodes = nodes
  config.links = links

  const node = svg.selectAll('g.org-chart-node').data(
    nodes.filter(d => d.id),
    d => d.id
  )

  svg.selectAll('#supervisorIcon').remove()
  supervisorIcon({
    svg,
    config,
    treeData,
    x: 80,
    y: -24,
  })

  const nodeEnter = node
    .enter()
    .insert('g')
    .attr('class', 'org-chart-node org-chart-node--department')
    .attr('transform', `translate(${parentNode.x0}, ${parentNode.y0})`)
    .on('click', onClick(config))

  return { nodes, node, nodeEnter, parentNode }
}

function formatCount(count) {
  return count == null || String(count).trim() === '0' ? '' : String(count)
}

function textStyleSignature(text) {
  const style = window.getComputedStyle(text.node())
  return [
    style.fontFamily,
    style.fontSize,
    style.fontWeight,
    style.fontStyle,
    style.letterSpacing,
    style.wordSpacing,
    style.textTransform,
  ]
}

function createTextLayout(wrapWidth) {
  return function positionText(text, value, y, baselineOffset, previousBottom) {
    const fontSize = parseFloat(text.style('font-size'))
    const baseline = y + fontSize * baselineOffset
    const lineStep = fontSize * 1.1
    text.attr('y', y).text(value).call(wrapText, wrapWidth, baseline, lineStep)

    const lines = text.selectAll('tspan')
    const lastBaseline = baseline + (lines.size() - 1) * lineStep
    const element = text.node()
    const box = text.text() && element.getBBox && element.getBBox()
    if (!box || !box.height) {
      return {
        lastY: lastBaseline - fontSize * baselineOffset,
        top: baseline - fontSize * 0.8,
        bottom: lastBaseline,
      }
    }

    const shift = Math.max(0, previousBottom + minTextGap - box.y)
    if (shift) {
      text.attr('y', y + shift)
      lines.attr('y', (d, i) => baseline + i * lineStep + shift)
    }
    return {
      lastY: lastBaseline - fontSize * baselineOffset + shift,
      top: box.y + shift,
      bottom: box.y + box.height + shift,
    }
  }
}

function positionCount(card, reports, countLabel, height, footerPadding, fontSize) {
  const baseline = height - footerPadding
  const y = baseline - fontSize * 0.9
  if (Number(reports.attr('y')) !== y || Number(countLabel.attr('y')) !== baseline) {
    reports.attr('y', y)
    countLabel.attr('y', baseline)
  }
  card.select('.org-chart-loading')
    .attr('transform', `translate(0,${Number(reports.attr('y')) + 8})`)
  return baseline
}

function finishRender(config, renderState, renderedNodeHeight) {
  const {
    svg,
    nodeHeight,
    lineDepthY,
    animationDuration,
    backgroundColor,
    borderColor,
    downloadImageId,
    onConfigChange,
  } = config
  const { nodes, node, parentNode } = renderState

  config.renderedNodeHeight = renderedNodeHeight
  const depthSpacing = lineDepthY + renderedNodeHeight - nodeHeight
  nodes.forEach(d => {
    d.y = d.depth * depthSpacing
  })
  node.selectAll('rect.box, rect.org-chart-node-shadow')
    .attr('height', renderedNodeHeight)
  node.select('rect.box').style('cursor', helpers.getCursorForNode)

  node
    .transition()
    .duration(animationDuration)
    .attr('transform', d => `translate(${d.x},${d.y})`)
    .select('rect.box')
    .attr('fill', backgroundColor)
    .attr('stroke', borderColor)

  node
    .exit()
    .transition()
    .duration(animationDuration)
    .attr('transform', d => `translate(${parentNode.x},${parentNode.y})`)
    .remove()

  renderLines(config)

  nodes.forEach(d => {
    d.x0 = d.x
    d.y0 = d.y
  })

  let nodeLeftX = -80
  let nodeRightX = 80
  let nodeY = 240
  nodes.forEach(d => {
    nodeLeftX = d.x < nodeLeftX ? d.x : nodeLeftX
    nodeRightX = d.x > nodeRightX ? d.x : nodeRightX
    nodeY = d.y > nodeY ? d.y : nodeY
  })

  config.nodeRightX = nodeRightX
  config.nodeY = nodeY
  config.nodeLeftX = nodeLeftX * -1

  d3.select(downloadImageId).on('click', function() {
    exportOrgChartImage(config)
  })

  if (onConfigChange) onConfigChange(config)
}

function renderDepartment(config) {
  const {
    nodeWidth,
    nodeHeight,
    nodePaddingX,
    nodePaddingY,
    nodeBorderRadius,
    avatarWidth,
    backgroundColor,
    borderColor,
    nameColor,
    titleColor,
    reportsColor,
    onDepartmentPeopleClick,
  } = config
  const renderState = beginRender(config)
  const { node, nodeEnter } = renderState

  nodeEnter
    .append('rect')
    .attr('class', 'org-chart-node-shadow')
    .attr('width', nodeWidth)
    .attr('height', nodeHeight)
    .attr('fill', backgroundColor)
    .attr('stroke', borderColor)
    .attr('rx', nodeBorderRadius)
    .attr('ry', nodeBorderRadius)
    .attr('fill-opacity', 0.05)
    .attr('stroke-opacity', 0.025)
    .attr('filter', 'url(#boxShadow)')

  nodeEnter
    .append('rect')
    .attr('class', d => d.isHighlight ? `${cardClasses.highlight} box` : 'box')
    .attr('width', nodeWidth)
    .attr('height', nodeHeight)
    .attr('id', d => d.id)
    .attr('fill', backgroundColor)
    .attr('stroke', borderColor)
    .attr('rx', nodeBorderRadius)
    .attr('ry', nodeBorderRadius)

  // Department avatars use the same kind of SVG image source as person
  // avatars: an image URL, imported SVG asset URL, or data URL.
  nodeEnter
    .append('image')
    .attr('class', 'org-chart-department-avatar')
    .attr('width', avatarWidth)
    .attr('height', avatarWidth)
    .attr('x', nodeWidth / 2 - avatarWidth / 2)
    .attr('y', 8)
    .attr('preserveAspectRatio', 'xMidYMid meet')
    .attr('display', d => d.department.avatar ? null : 'none')
    .attr('href', d => d.department.avatar)
    .attr('xlink:href', d => d.department.avatar)

  node.selectAll('.org-chart-department-avatar')
    .attr('display', d => d.department.avatar ? null : 'none')
    .attr('href', d => d.department.avatar)
    .attr('xlink:href', d => d.department.avatar)

  const iconY = 8
  const iconSize = 24
  const nameY = iconY + iconSize + Math.max(8, nodePaddingY * 0.75)
  const footerPadding = Math.max(3, nodePaddingY * 0.4)
  const positionText = createTextLayout(Math.max(1, nodeWidth - nodePaddingX))

  nodeEnter
    .append('text')
    .attr('class', `${cardClasses.name} unedited`)
    .attr('x', nodeWidth / 2)
    .style('cursor', 'pointer')
    .style('fill', nameColor)
    .style('font-size', '14px')

  nodeEnter
    .append('text')
    .attr('class', `${cardClasses.code} unedited`)
    .attr('x', nodeWidth / 2)
    .style('font-size', '12px')
    .style('cursor', 'pointer')
    .style('fill', titleColor)

  nodeEnter
    .append('text')
    .attr('class', cardClasses.count)
    .attr('x', nodeWidth / 2)
    .style('font-size', '14px')
    .style('font-weight', 400)
    .style('cursor', 'pointer')
    .style('fill', reportsColor)
    .append('tspan')
    .attr('x', nodeWidth / 2)
    .style('text-anchor', 'middle')

  const hasPeopleAction = typeof onDepartmentPeopleClick === 'function'
  const peopleAction = node
    .selectAll('.org-chart-department-people')
    .data(d => hasPeopleAction && d.department.showPeopleIcon === true ? [d] : [])

  peopleAction.exit().remove()

  const peopleActionEnter = peopleAction.enter()
    .append('g')
    .attr('class', 'org-chart-node-action org-chart-department-people')
    .attr('role', 'button')
    .attr('tabindex', 0)
    .style('cursor', 'pointer')
  iconPeople({ svg: peopleActionEnter, x: nodeWidth - iconSize - 8, y: iconY })

  const invokePeopleAction = datum => {
    const event = d3.event
    event.stopPropagation()
    event.preventDefault()
    onDepartmentPeopleClick(datum, event)
  }

  peopleAction
    .attr('aria-label', d => d.department.name
      ? `View people in ${d.department.name}`
      : 'View department people')
    .on('click', invokePeopleAction)
    .on('keydown', datum => {
      if (d3.event.key === 'Enter' || d3.event.key === ' ' ||
          d3.event.keyCode === 13 || d3.event.keyCode === 32) {
        invokePeopleAction(datum)
      }
    })
    .on('mousedown', () => d3.event.stopPropagation())
    .on('touchstart', () => d3.event.stopPropagation())

  let renderedNodeHeight = nodeHeight
  const cardLayouts = []
  node.each(function(d) {
    const card = d3.select(this)
    const nameText = card.select('.org-chart-node-name')
    const codeText = card.select('.org-chart-department-code')
    const reports = card.select('.org-chart-node-count')
    const countLabel = reports.select('tspan')
    const { name, code } = d.department
    const codeValue = code == null ? '' : String(code).trim()
    const countText = formatCount(d.department.childCount)
    if (countLabel.text() !== countText) countLabel.text(countText)

    const contentKey = JSON.stringify([
      name,
      codeValue,
      Boolean(d.department.avatar),
      avatarWidth,
      nodeWidth,
      nodePaddingX,
      nodePaddingY,
    ])
    let layout = this.__orgChartLayout
    if (!layout || layout.contentKey !== contentKey) {
      codeText.style('display', codeValue ? null : 'none')
    }

    const layoutKey = JSON.stringify([
      contentKey,
      document.fonts && document.fonts.status,
      textStyleSignature(nameText),
      textStyleSignature(codeText),
    ])
    if (!layout || layout.key !== layoutKey) {
      const avatarGap = Math.max(8, nodePaddingY * 0.75)
      const departmentNameY = d.department.avatar
        ? 8 + avatarWidth + avatarGap
        : nameY
      const namePosition = positionText(nameText, name, departmentNameY, 0.3, -Infinity)
      let lastText = namePosition
      if (codeValue) {
        lastText = positionText(
          codeText,
          codeValue,
          namePosition.lastY + nodePaddingY + 6,
          0.1,
          namePosition.bottom
        )
      } else {
        codeText.text('')
      }
      layout = {
        key: layoutKey,
        contentKey,
        lastText,
      }
      this.__orgChartLayout = layout
    }

    const countFontSize = parseFloat(reports.style('font-size'))
    const reportsY = layout.lastText.lastY + 10
    const minimumFooterY = Math.max(
      reportsY + countFontSize * 0.9,
      layout.lastText.bottom + minTextGap + countFontSize * 0.8
    )
    cardLayouts.push({ card, reports, countLabel, countFontSize })
    renderedNodeHeight = Math.max(
      renderedNodeHeight,
      Math.ceil(minimumFooterY + footerPadding)
    )
  })

  cardLayouts.forEach(({ card, reports, countLabel, countFontSize }) => {
    positionCount(
      card,
      reports,
      countLabel,
      renderedNodeHeight,
      footerPadding,
      countFontSize
    )
  })

  finishRender(config, renderState, renderedNodeHeight)
}

module.exports = renderDepartment
