const d3 = require('d3')
const loadingSpinner = require('./components/loadingSpinner')

module.exports = onParentClick

function onParentClick(configOnClick, children, supervisorIcon) {
  d3.event.preventDefault()

  const { loadConfig } = configOnClick
  const config = loadConfig()
  const { loadParent } = config

  if (children._loadingParent) return

  // If this node has `hasParent` set to true,
  // attempt to load using the `loadParent` config function
  if (children.hasParent) {
    if (!loadParent) {
      console.error('react-org-chart.onClick: loadParent() not found in config')
      return
    }

    const result = loadParent(children)
    const handler = handleResult(loadConfig, children)

    // Check if the result is a promise and render the children
    if (result && typeof result.then === 'function') {
      children._loadingParent = true
      supervisorIcon
        .selectAll('.org-chart-supervisor-icon-dots')
        .style('visibility', 'hidden')
      loadingSpinner(supervisorIcon, {
        className: 'org-chart-parent-loading',
        x: 15.5,
        y: 16,
        color: config.reportsColor,
        label: config.isDepartmentChart ? 'Loading parent department' : 'Loading superior',
      })

      const clearLoading = () => {
        delete children._loadingParent
        supervisorIcon.select('.org-chart-parent-loading').remove()
        supervisorIcon
          .selectAll('.org-chart-supervisor-icon-dots')
          .style('visibility', null)
      }

      return Promise.resolve(result).then(
        datum => {
          try {
            return handler(datum)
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
}

function handleResult(loadConfig, d) {
  return datum => {
    const config = loadConfig()
    const { render, isDepartmentChart } = config
    const children = datum.children || []
    const result = isDepartmentChart
      ? {
          ...datum,
          children: [{ ...children.find(child => child.id === d.id), ...d }],
        }
      : {
          ...datum,
          children: children.map(child =>
            child.id === d.id ? { ...child, ...d } : child
          ),
        }

    // Pass in the newly rendered datum as the sourceNode
    // which tells the child nodes where to animate in from
    render({
      ...config,
      treeData: { ...result, _children: null },
      sourceNode: result,
    })
  }
}
