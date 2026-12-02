const { createElement, PureComponent } = require('react')
const { init } = require('../chart')

class DepartmentOrgChart extends PureComponent {
  render() {
    const { id } = this.props

    return createElement('div', {
      id,
    })
  }

  static defaultProps = {
    id: 'react-department-org-chart',
    downloadImageId: 'download-department-image',
    zoomInId: 'department-zoom-in',
    zoomOutId: 'department-zoom-out',
    zoomExtentId: 'department-zoom-extent',
  }

  static init(options) {
    return init({
      ...options,
      isDepartmentChart: true,
    })
  }

  componentDidMount() {
    const {
      id,
      downloadImageId,
      zoomInId,
      zoomOutId,
      zoomExtentId,
      tree,
      ...options
    } = this.props

    this.constructor.init({
      id: `#${id}`,
      downloadImageId: `#${downloadImageId}`,
      zoomInId: zoomInId,
      zoomOutId: zoomOutId,
      zoomExtentId: zoomExtentId,
      data: tree,
      ...options,
    })
  }
}

module.exports = DepartmentOrgChart
