import React from 'react'
import './App.css'
import OrgChart, { DepartmentOrgChart } from '@peopleweek/react-org-chart'
import { BrowserRouter, Route } from 'react-router-dom'
import {
  tree,
  tree1,
  tree2,
  tree3,
  tree4,
  departmentTree,
  departmentChildren,
  departmentGrandchildren,
  departmentParent,
} from './Tree'
import avatarPersonnel from './assets/avatar-personnel.svg'

const detailFieldOptions = [
  { value: 'title', label: 'Title' },
  { value: 'department', label: 'Department' },
  { value: 'entity', label: 'Entity' },
  { value: 'workLocation', label: 'Place of work' },
]

const addExampleDetails = node => ({
  ...node,
  person: {
    department: 'Example Department',
    workLocation: 'Skopje',
    entity: 'Example Entity',
    ...node.person,
  },
})

const createExpandedDepartmentTree = node => {
  const children = node.id === 'facilities'
    ? departmentChildren
    : node.id === 'space-planning'
      ? departmentGrandchildren
      : node.children

  return {
    ...node,
    department: { ...node.department },
    ...(children ? { children: children.map(createExpandedDepartmentTree) } : {}),
  }
}

const ChartControls = ({ zoomInId, zoomOutId, downloadImageId }) => (
  <div className="chart-controls">
    <button
      className="btn btn-outline-primary zoom-button"
      id={zoomInId}
      aria-label="Zoom in"
    >
      +
    </button>
    <button
      className="btn btn-outline-primary zoom-button"
      id={zoomOutId}
      aria-label="Zoom out"
    >
      -
    </button>
    <button className="btn btn-outline-primary" id={downloadImageId}>
      Download as image
    </button>
  </div>
)

export default class App extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      tree: {
        ...addExampleDetails(tree),
        children: tree1.map(addExampleDetails),
      },
      downloadingChart: false,
      selectedDepartmentName: null,
      highlightPostNumbers: [1],
      includeFields: {
        title: true,
        department: true,
        entity: false,
        workLocation: false,
      },
    }
    this.departmentTree = createExpandedDepartmentTree(departmentTree)
  }

  getChild = id => {
    switch (id) {
      case 100:
        return tree1
      case 36:
        return tree2
      case 56:
        return tree3
      case 25:
        return tree4
      default:
        return console.log('no children')
    }
  }

  getDepartmentChildren = id => {
    switch (id) {
      case 'facilities':
        return departmentChildren
      case 'space-planning':
        return departmentGrandchildren
      default:
        return []
    }
  }

  getParent = d => {
    if (d.id === 100) {
      return {
        id: 500,
        person: {
          id: 500,
          avatar: avatarPersonnel,
          department: '',
          name: 'Pascal ruth',
          title: 'Member',
          reports: 1,
        },
        hasChild: false,
        hasParent: false,
        children: [d],
      }
    } else {
      return d
    }
  }

  handleDownload = () => {
    this.setState({ downloadingChart: false })
  }

  handleDepartmentPeopleClick = node => {
    this.setState({ selectedDepartmentName: node.department.name })
  }

  handleDetailFieldChange = (field, checked) => {
    this.setState(({ includeFields }) => ({
      includeFields: { ...includeFields, [field]: checked },
    }))
  }

  render() {
    const {
      tree,
      downloadingChart,
      includeFields,
      selectedDepartmentName,
    } = this.state

    return (
      <BrowserRouter basename="/react-org-chart">
        <Route exact path="/">
          <main className="chart-examples">
            <header className="example-header">
              <a
                className="github-link"
                href="https://github.com/PeopleWeek/react-org-chart"
              >
                GitHub
              </a>
            </header>
            <section
              className="chart-example"
              aria-labelledby="people-chart-heading"
            >
              <header className="chart-header">
                <h2 id="people-chart-heading">People org chart</h2>
                <ChartControls
                  zoomInId="zoom-in"
                  zoomOutId="zoom-out"
                  downloadImageId="download-image"
                />
                {downloadingChart && <div>Downloading chart</div>}
                <div className="detail-field-controls" role="group" aria-label="Person details">
                  {detailFieldOptions.map(({ value, label }) => (
                    <label className="detail-field-control" key={value}>
                      <input
                        type="checkbox"
                        name={value}
                        checked={includeFields[value]}
                        onChange={event =>
                          this.handleDetailFieldChange(value, event.target.checked)
                        }
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </header>
              <OrgChart
                tree={tree}
                includeFields={includeFields}
                downlowdedOrgChart={d => {
                  this.handleDownload()
                }}
                loadImage={d => {
                  return Promise.resolve(avatarPersonnel)
                }}
                loadParent={d => {
                  const parentData = this.getParent(d)
                  return new Promise(resolve => {
                    setTimeout(
                      () => resolve(addExampleDetails(parentData)),
                      1500
                    )
                  })
                }}
                loadChildren={d =>
                  new Promise(resolve => {
                    setTimeout(() => {
                      const children = this.getChild(d.id)
                      resolve(children && children.map(addExampleDetails))
                    }, 1500)
                  })
                }
              />
            </section>
            <section
              className="chart-example"
              aria-labelledby="department-chart-heading"
            >
              <header className="chart-header">
                <h2 id="department-chart-heading">Department org chart</h2>
                {selectedDepartmentName && (
                  <span className="department-action-feedback" role="status">
                    People requested for {selectedDepartmentName}
                  </span>
                )}
                <ChartControls
                  zoomInId="department-zoom-in"
                  zoomOutId="department-zoom-out"
                  downloadImageId="download-department-image"
                />
              </header>
              <DepartmentOrgChart
                tree={this.departmentTree}
                onDepartmentPeopleClick={this.handleDepartmentPeopleClick}
                loadChildren={node =>
                  new Promise(resolve => {
                    setTimeout(
                      () => resolve(this.getDepartmentChildren(node.id)),
                      1500
                    )
                  })
                }
                loadParent={node =>
                  new Promise(resolve => {
                    setTimeout(
                      () => resolve({ ...departmentParent, children: [node] }),
                      1500
                    )
                  })
                }
              />
            </section>
          </main>
        </Route>
      </BrowserRouter>
    )
  }
}
