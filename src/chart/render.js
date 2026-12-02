const d3 = require('d3')
const { helpers, wrapText, covertImageToBase64 } = require('../utils')
const renderLines = require('./renderLines')
const exportOrgChartImage = require('./exportOrgChartImage')
const onClick = require('./onClick')
const supervisorIcon = require('./components/supervisorIcon')
const iconLink = require('./components/iconLink')
const { includeFields: defaultIncludeFields } = require('./config')

const cardClasses = {
  name: 'org-chart-node-name org-chart-person-name',
  count: 'org-chart-node-count org-chart-person-reports',
  link: 'org-chart-node-link org-chart-person-link',
  highlight: 'org-chart-node-highlight org-chart-person-highlight',
}

const detailClasses = {
  title: 'org-chart-node-primary-detail org-chart-person-title',
  department: 'org-chart-node-secondary-detail org-chart-person-secondary-detail',
  entity: 'org-chart-person-entity',
  workLocation: 'org-chart-person-work-location',
}
const personFields = Object.keys(defaultIncludeFields)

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

  if (!treeData._loadingParent) {
    svg.selectAll('#supervisorIcon').remove()
    supervisorIcon({
      svg,
      config,
      treeData,
      x: 80,
      y: -24,
    })
  }

  const nodeEnter = node
    .enter()
    .insert('g')
    .attr('class', 'org-chart-node org-chart-node--person')
    .attr('transform', `translate(${parentNode.x0}, ${parentNode.y0})`)
    .on('click', onClick(config))

  return { nodes, node, nodeEnter, parentNode }
}

function getDetailValues(record, includeFields) {
  return personFields.map(field => {
    const value = record[field]
    return includeFields[field] === true && value != null ? String(value).trim() : ''
  })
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

function shiftText(text, offset) {
  const shiftY = function() {
    return Number(this.getAttribute('y')) + offset
  }
  text.attr('y', shiftY).selectAll('tspan').attr('y', shiftY)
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

function render(config) {
  const {
    svg,
    nodeWidth,
    nodeHeight,
    nodePaddingX,
    nodePaddingY,
    nodeBorderRadius,
    avatarWidth,
    backgroundColor,
    nameColor,
    titleColor,
    reportsColor,
    includeFields = defaultIncludeFields,
    borderColor,
    onPersonLinkClick,
    loadImage,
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

  const nameY = nodePaddingY * 1.8 + avatarWidth
  const detailSpacing = 16
  const footerPadding = Math.max(3, nodePaddingY * 0.4)
  const positionText = createTextLayout(Math.max(1, nodeWidth - nodePaddingX))

  nodeEnter
    .append('text')
    .attr('class', `${cardClasses.name} unedited`)
    .attr('x', nodeWidth / 2)
    .style('cursor', 'pointer')
    .style('fill', nameColor)
    .style('font-size', '14px')

  personFields.forEach(field => {
    nodeEnter
      .append('text')
      .attr('class', `org-chart-person-detail ${detailClasses[field]} unedited`)
      .attr('data-field', field)
      .attr('x', nodeWidth / 2)
      .style('font-size', '12px')
      .style('cursor', 'pointer')
      .style('fill', titleColor)
  })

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

  nodeEnter
    .append('image')
    .attr('id', d => `image-${d.id}`)
    .attr('width', avatarWidth)
    .attr('height', avatarWidth)
    .attr('x', nodeWidth / 2 - avatarWidth / 2)
    .attr('y', nodePaddingY / 2)
    .attr('stroke', borderColor)
    .attr('s', d => {
      d.person.hasImage
        ? d.person.avatar
        : loadImage(d).then(res => {
            covertImageToBase64(res, function(dataUrl) {
              svg.select(`#image-${d.id}`).attr('href', dataUrl)
              d.person.avatar = dataUrl
            })
            d.person.hasImage = true
            return d.person.avatar
          })
    })
    .attr('src', d => d.person.avatar)
    .attr('href', d => d.person.avatar)
    .attr('clip-path', 'url(#avatarClip)')

  const nodeLink = nodeEnter
    .append('a')
    .attr('class', cardClasses.link)
    .attr('display', d => d.person.link ? '' : 'none')
    .attr('xlink:href', d => d.person.link)
    .on('click', datum => {
      d3.event.stopPropagation()
      if (onPersonLinkClick) onPersonLinkClick(datum, d3.event)
    })
  iconLink({ svg: nodeLink, x: nodeWidth - 20, y: 8 })

  let renderedNodeHeight = nodeHeight
  const cardLayouts = []
  node.each(function(d) {
    const card = d3.select(this)
    const nameText = card.select('.org-chart-node-name')
    const details = card.selectAll('.org-chart-person-detail')
    const reports = card.select('.org-chart-node-count')
    const countLabel = reports.select('tspan')
    const values = getDetailValues(d.person, includeFields)
    const countText = formatCount(d.person.reports)
    if (countLabel.text() !== countText) countLabel.text(countText)

    const contentKey = JSON.stringify([
      d.person.name,
      values,
      nodeWidth,
      nodePaddingX,
      nodePaddingY,
      avatarWidth,
    ])
    let layout = this.__orgChartLayout
    if (!layout || layout.contentKey !== contentKey) {
      details.style('display', (d, i) => values[i] ? null : 'none')
    }

    const detailStyles = []
    details.each(function(d, i) {
      if (values[i]) detailStyles.push(textStyleSignature(d3.select(this)))
    })
    const layoutKey = JSON.stringify([
      contentKey,
      document.fonts && document.fonts.status,
      textStyleSignature(nameText),
      detailStyles,
    ])
    if (!layout || layout.key !== layoutKey) {
      let lastText = positionText(nameText, d.person.name, nameY, 0.3, -Infinity)
      let spacing = nodePaddingY + 6
      details.each(function(d, i) {
        const text = d3.select(this)
        if (!values[i]) {
          text.text('')
          return
        }
        lastText = positionText(
          text,
          values[i],
          lastText.lastY + spacing,
          0.1,
          lastText.bottom
        )
        spacing = detailSpacing
      })
      layout = {
        key: layoutKey,
        contentKey,
        lastText,
      }
      this.__orgChartLayout = layout
    }

    const countFontSize = parseFloat(reports.style('font-size'))
    const reportsY = Math.max(
      nameY + nodePaddingY + 60,
      layout.lastText.lastY + 10
    )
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
    positionCount(card, reports, countLabel, renderedNodeHeight, footerPadding, countFontSize)
  })

  finishRender(config, renderState, renderedNodeHeight)
}

module.exports = render
