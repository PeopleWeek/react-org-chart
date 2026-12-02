const { createElement, PureComponent } = require('react')
const { init } = require('../chart')
const { includeFields } = require('../chart/config')

class OrgChart extends PureComponent {
  static init = init

  render() {
    const { id } = this.props

    return createElement('div', {
      id,
    })
  }

  static defaultProps = {
    id: 'react-org-chart',
    downloadImageId: 'download-image',
    zoomInId: 'zoom-in',
    zoomOutId: 'zoom-out',
    zoomExtentId: 'zoom-extent',
    includeFields,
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
      onConfigChange: config => {
        this.config = config
        if (this.props.onConfigChange) this.props.onConfigChange(config)
      },
    })
  }

  componentDidUpdate(prevProps) {
    const { includeFields } = this.props
    if (this.config && prevProps.includeFields !== includeFields) {
      this.config.render({ ...this.config, includeFields })
    }
  }
}

module.exports = OrgChart
