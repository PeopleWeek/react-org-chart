const d3 = require('d3')
const { collapse } = require('../utils')
const loadingSpinner = require('./components/loadingSpinner')

module.exports = onClick

function onClick(configOnClick) {
  const { loadConfig } = configOnClick

  return function(datum) {
    if (d3.event.defaultPrevented) return
    const config = loadConfig()
    const {
      loadChildren,
      render,
      isDepartmentChart,
      onDepartmentClick,
      onPersonClick,
    } = config
    const onNodeClick = isDepartmentChart ? onDepartmentClick : onPersonClick
    const node = d3.select(this)
    d3.event.preventDefault()

    if (datum._loadingChildren) return

    if (onNodeClick) {
      const result = onNodeClick(datum, d3.event)

      // A false return cancels the default node action.
      if (typeof result === 'boolean' && !result) {
        return
      }
    }

    // If this node doesn't have children but `hasChild` is true,
    // attempt to load using the `loadChildren` config function
    if (!datum.children && !datum._children && datum.hasChild) {
      if (!loadChildren) {
        console.error(
          'react-org-chart.onClick: loadChildren() not found in config'
        )
        return
      }

      const result = loadChildren(datum)
      const handler = handleChildrenResult(loadConfig, datum)

      // Check if the result is a promise and render the children
      if (result && typeof result.then === 'function') {
        datum._loadingChildren = true
        showLoadingIndicator(node, config)

        const clearLoading = () => {
          delete datum._loadingChildren
          node.select('.org-chart-loading').remove()
          node.select('.org-chart-node-count').style('visibility', null)
        }

        return Promise.resolve(result).then(
          children => {
            try {
              return handler(children)
            } finally {
              clearLoading()
            }
          },
          error => {
            clearLoading()
            throw error
          }
        )
      } else {
        return handler(result)
      }
    }

    if (datum.children) {
      // Collapse the children
      config.callerNode = datum
      config.callerMode = 0
      datum._children = datum.children
      datum.children = null
    } else {
      // Expand the children
      config.callerNode = datum
      config.callerMode = 1
      datum.children = datum._children
      datum._children = null
    }

    // Pass in the clicked datum as the sourceNode which
    // tells the child nodes where to animate in from
    render({
      ...config,
      sourceNode: datum,
    })
  }
}

function showLoadingIndicator(node, config) {
  const { nodeWidth, reportsColor } = config
  const centerX = nodeWidth / 2
  const reports = node.select('.org-chart-node-count')
  const centerY = Number(reports.attr('y')) + 8
  reports.style('visibility', 'hidden')

  loadingSpinner(node, {
    className: 'org-chart-loading',
    x: centerX,
    y: 0,
    color: reportsColor,
    label: config.isDepartmentChart ? 'Loading child departments' : 'Loading reports',
  })
  node.select('.org-chart-loading').attr('transform', `translate(0,${centerY})`)
}

function handleChildrenResult(loadConfig, datum) {
  return children => {
    const config = loadConfig()
    const { tree, render, isDepartmentChart } = config
    if (isDepartmentChart && !children.length) {
      datum.hasChild = false
    }
    const result = {
      ...datum,
      children,
    }

    // Collapse the nested children
    children.forEach(collapse)

    result.children.forEach(child => {
      if (!tree.nodes(datum)[0]._children) {
        tree.nodes(datum)[0]._children = []
      }

      child.x = datum.x
      child.y = datum.y
      child.x0 = datum.x0
      child.y0 = datum.y0

      tree.nodes(datum)[0]._children.push(child)
    })

    if (datum.children) {
      // Collapse the children
      config.callerNode = datum
      config.callerMode = 0
      datum._children = datum.children
      datum.children = null
    } else {
      // Expand the children
      config.callerNode = null
      config.callerMode = 1
      datum.children = datum._children
      datum._children = null
    }

    // Pass in the newly rendered datum as the sourceNode
    // which tells the child nodes where to animate in from
    render({
      ...config,
      sourceNode: result,
    })
  }
}
