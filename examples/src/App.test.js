import React from 'react';
import ReactDOM from 'react-dom';
import OrgChart, { DepartmentOrgChart } from '@peopleweek/react-org-chart';
import App from './App';
import {
  tree as samplePeopleTree,
  tree1,
  tree2,
  tree3,
  departmentTree as sampleDepartmentTree,
  departmentChildren,
  departmentGrandchildren,
  departmentParent,
} from './Tree';

it('defines both charts directly from PureComponent', () => {
  expect(Object.getPrototypeOf(OrgChart.prototype))
    .toBe(React.PureComponent.prototype);
  expect(Object.getPrototypeOf(DepartmentOrgChart.prototype))
    .toBe(React.PureComponent.prototype);
});

it('uses separate chart defaults and accepts department overrides', () => {
  const personTree = {
    id: 'manager',
    person: { name: 'Alex', avatar: '', hasImage: true },
  };
  const departmentTree = {
    id: 'operations',
    department: { name: 'Operations', showPeopleIcon: true },
  };
  const charts = [
    {
      Component: OrgChart,
      tree: personTree,
      expectedHeight: 220,
      expectedConfig: {
        includeFields: { title: true, department: true, entity: false, workLocation: false },
      },
    },
    {
      Component: DepartmentOrgChart,
      tree: departmentTree,
      expectedHeight: 112,
    },
    {
      Component: DepartmentOrgChart,
      tree: departmentTree,
      options: { nodeHeight: 144 },
      expectedHeight: 144,
    },
  ];

  for (const { Component, tree, options, expectedHeight, expectedConfig } of charts) {
    const div = document.createElement('div');
    document.body.appendChild(div);
    let config;

    try {
      ReactDOM.render(
        <Component
          tree={tree}
          shouldResize={false}
          onConfigChange={nextConfig => { config = nextConfig; }}
          {...options}
        />,
        div
      );

      expect(config.nodeHeight).toBe(expectedHeight);
      if (expectedConfig) expect(config).toMatchObject(expectedConfig);
      expect(config).not.toHaveProperty('detailFields');
      expect(div.querySelector('.org-chart-department-people')).toBeNull();
    } finally {
      ReactDOM.unmountComponentAtNode(div);
      div.remove();
    }
  }
});

beforeEach(() => {
  SVGElement.prototype.getComputedTextLength = function() {
    return this.textContent.length * 7;
  };
});

afterEach(() => {
  delete SVGElement.prototype.getComputedTextLength;
});

it('renders a people tree and a department tree', () => {
  const originalPath = window.location.pathname;
  window.history.replaceState(null, '', '/react-org-chart/');
  const div = document.createElement('div');
  document.body.appendChild(div);

  try {
    const app = ReactDOM.render(<App />, div);

    const people = div.querySelector('#react-org-chart');
    expect(people.querySelectorAll('.org-chart-node')).toHaveLength(6);
    expect(people.querySelectorAll('image')).toHaveLength(6);

    const departments = div.querySelector('#react-department-org-chart');
    expect(departments.querySelectorAll('.org-chart-node')).toHaveLength(5);
    expect(departments.querySelector('image')).toBeNull();

    const roles = [
      ['org-chart-node-name', 'org-chart-person-name'],
      ['org-chart-node-primary-detail', 'org-chart-person-title'],
      ['org-chart-node-count', 'org-chart-person-reports'],
    ];
    for (const [chart, modifier] of [
      [people, 'org-chart-node--person'],
      [departments, 'org-chart-node--department'],
    ]) {
      for (const card of chart.querySelectorAll('.org-chart-node')) {
        expect(card.classList.contains(modifier)).toBe(true);
        for (const [role, legacy] of roles) {
          const element = card.querySelector(`.${role}`);
          expect(element).not.toBeNull();
          expect(element.classList.contains(legacy)).toBe(true);
        }
      }
    }

    for (const card of people.querySelectorAll('.org-chart-node')) {
      expect(card.querySelector('.org-chart-node-secondary-detail').classList
        .contains('org-chart-person-secondary-detail')).toBe(true);
      expect(card.querySelector('.org-chart-node-link')).not.toBeNull();
    }
    const departmentsWithPeopleIcons = [];
    for (const card of departments.querySelectorAll('.org-chart-node')) {
      expect(card.querySelector('.org-chart-department-code')).not.toBeNull();
      expect(card.querySelector('.org-chart-node-secondary-detail')).toBeNull();
      expect(card.querySelector('.org-chart-node-link')).toBeNull();
      if (card.querySelector('.org-chart-department-people')) {
        departmentsWithPeopleIcons.push(card.querySelector('rect.box').id);
      }
    }
    expect(departmentsWithPeopleIcons.sort()).toEqual([
      'employee-communications', 'facilities', 'operations',
    ]);

    const operations = departments.querySelector('#operations').parentNode;
    const details = Array.from(operations.querySelectorAll('text'))
      .map(text => Array.from(text.querySelectorAll('tspan'))
        .map(line => line.textContent).join(' '))
      .filter(Boolean);
    expect(details).toEqual([
      'Operations',
      'OPS',
      '4',
    ]);
    const childCount = id => departments.querySelector(`#${id}`).parentNode
      .querySelector('.org-chart-node-count').textContent;
    expect(childCount('operations')).toBe('4');
    expect(childCount('facilities')).toBe('3');
    expect(childCount('procurement')).toBe('');

    const missingPerson = people.querySelector('[id="33"]').parentNode;
    const missingDepartment = departments.querySelector('#records-management').parentNode;
    expect(missingPerson.querySelector('.org-chart-node-primary-detail').style.display)
      .toBe('none');
    expect(missingPerson.querySelector('.org-chart-node-secondary-detail').style.display)
      .toBe('none');
    expect(missingDepartment.querySelector('.org-chart-department-code').style.display)
      .toBe('none');
    for (const card of [missingPerson, missingDepartment]) {
      expect(card.__data__.hasChild).toBeFalsy();
      expect(card.querySelector('.org-chart-node-count').textContent).toBe('');
    }

    const personCard = people.querySelector('[id="100"]').parentNode;
    const inputs = Array.from(div.querySelectorAll('.detail-field-controls input'));
    const personDetails = card => Array.from(card.querySelectorAll('.org-chart-person-detail'))
      .filter(text => text.style.display !== 'none')
      .map(text => Array.from(text.querySelectorAll('tspan'))
        .map(line => line.textContent).join(' '));
    expect(inputs.map(input => input.name)).toEqual([
      'title', 'department', 'entity', 'workLocation',
    ]);
    expect(inputs.map(input => input.checked)).toEqual([true, true, false, false]);
    expect(personDetails(personCard)).toEqual(['Manager', 'Example Department']);
    const initialHeight = Number(personCard.querySelector('rect.box').getAttribute('height'));
    inputs[2].click();
    inputs[3].click();
    expect(personDetails(personCard)).toEqual([
      'Manager', 'Example Department', 'Example Entity', 'Skopje',
    ]);
    expect(personDetails(missingPerson)).toEqual(['Example Entity', 'Skopje']);
    expect(Number(personCard.querySelector('rect.box').getAttribute('height')))
      .toBeGreaterThan(initialHeight);
    inputs[0].click();
    inputs[2].click();
    expect(personDetails(personCard)).toEqual(['Example Department', 'Skopje']);
    inputs[1].click();
    inputs[3].click();
    expect(personDetails(personCard)).toEqual([]);
    expect(people.querySelector('[id="100"]').parentNode).toBe(personCard);

    const departmentNameYs = Array.from(departments.querySelectorAll('.org-chart-node'))
      .map(card => Number(card.querySelector('.org-chart-node-name').getAttribute('y')));
    expect(new Set(departmentNameYs).size).toBe(1);
    const icon = operations.querySelector('.org-chart-department-people-icon');
    const iconY = Number(icon.getAttribute('transform').match(/,([^)]*)\)/)[1]);
    const iconBottom = iconY + Number(icon.querySelector('rect').getAttribute('height'));
    expect(departmentNameYs[0]).toBeGreaterThan(iconBottom);

    const peopleParent = app.getParent(app.state.tree);
    expect(peopleParent.id).toBe(500);
    expect(peopleParent.hasParent).toBe(false);
    expect(peopleParent.children).toEqual([app.state.tree]);
    expect(departmentParent.hasParent).toBe(false);
    expect(app.getChild(36)).toBe(tree2);
    expect(app.getChild(56)).toBe(tree3);
    expect(app.getDepartmentChildren('facilities')).toBe(departmentChildren);
    expect(app.getDepartmentChildren('space-planning')).toBe(departmentGrandchildren);

    for (const chart of [people, departments]) {
      const height = Number(chart.querySelector('rect.box').getAttribute('height'));
      const counts = Array.from(chart.querySelectorAll('.org-chart-node-count'))
        .filter(count => count.textContent);
      expect(counts.length).toBeGreaterThan(1);
      counts.forEach(count => {
        const baseline = Number(count.querySelector('tspan:last-child').getAttribute('y'));
        expect(height - baseline).toBeCloseTo(6.4);
      });
    }

    operations.querySelector('.org-chart-department-people').dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true })
    );
    expect(div.querySelector('.department-action-feedback').textContent)
      .toBe('People requested for Operations');
  } finally {
    ReactDOM.unmountComponentAtNode(div);
    div.remove();
    window.history.replaceState(null, '', originalPath);
  }
});

it('places wrapped text on leaves three layers below each starting node', () => {
  const clonePerson = node => ({
    id: node.id,
    person: { ...node.person, hasImage: true },
    hasChild: node.hasChild,
    hasParent: node.hasParent,
  });
  const peopleTree = clonePerson(samplePeopleTree);
  peopleTree.children = tree1.map(clonePerson);
  const tomasz = peopleTree.children.find(node => node.id === 36);
  tomasz.children = tree2.map(clonePerson);
  const sam = tomasz.children.find(node => node.id === 56);
  sam.children = tree3.map(clonePerson);

  const cloneDepartment = node => ({
    id: node.id,
    department: { ...node.department },
    hasChild: node.hasChild,
    hasParent: node.hasParent,
  });
  const departments = cloneDepartment(sampleDepartmentTree);
  departments.children = sampleDepartmentTree.children.map(cloneDepartment);
  const facilities = departments.children.find(node => node.id === 'facilities');
  facilities.children = departmentChildren.map(cloneDepartment);
  const spacePlanning = facilities.children.find(node => node.id === 'space-planning');
  spacePlanning.children = departmentGrandchildren.map(cloneDepartment);

  const charts = [
    {
      Component: OrgChart,
      tree: peopleTree,
      expand: [36, 56],
      longLeafIds: [46, 47, 48, 49],
    },
    {
      Component: DepartmentOrgChart,
      tree: departments,
      expand: ['facilities', 'space-planning'],
      longLeafIds: [
        'employee-engagement-services',
        'workplace-transformation',
        'occupancy-analytics',
      ],
    },
  ];

  const textRoles = [
    'org-chart-node-name',
    'org-chart-node-primary-detail',
    'org-chart-node-secondary-detail',
  ];
  const hasWrappedText = card => textRoles.some(role =>
    card.querySelectorAll(`.${role} tspan`).length > 1
  );

  for (const { Component, tree, expand, longLeafIds } of charts) {
    const div = document.createElement('div');
    document.body.appendChild(div);

    try {
      ReactDOM.render(<Component tree={tree} shouldResize={false} />, div);
      for (const id of expand) {
        div.querySelector(`[id="${id}"]`).parentNode.dispatchEvent(
          new MouseEvent('click', { bubbles: true, cancelable: true })
        );
      }

      for (const id of longLeafIds) {
        const card = div.querySelector(`[id="${id}"]`).parentNode;
        expect(card.__data__.depth).toBe(3);
        expect(card.__data__.hasChild).toBeFalsy();
        expect(card.__data__.children).toBeUndefined();
        expect(hasWrappedText(card)).toBe(true);
      }

      for (const card of div.querySelectorAll('.org-chart-node')) {
        if (hasWrappedText(card)) expect(card.__data__.depth).toBe(3);
      }

      if (Component === DepartmentOrgChart) {
        for (const id of ['employee-engagement-services', 'workplace-transformation']) {
          const card = div.querySelector(`[id="${id}"]`).parentNode;
          const codeLines = Array.from(card.querySelectorAll('.org-chart-department-code tspan'));
          expect(codeLines.length).toBeGreaterThan(1);
          expect(codeLines.map(line => line.textContent).join(' '))
            .toBe(card.__data__.department.code);
        }
        const shortCode = div.querySelector('[id="occupancy-analytics"]').parentNode;
        expect(shortCode.querySelectorAll('.org-chart-department-code tspan')).toHaveLength(1);

        const nameYs = Array.from(div.querySelectorAll('.org-chart-node'))
          .map(card => card.querySelector('.org-chart-node-name').getAttribute('y'));
        expect(new Set(nameYs).size).toBe(1);
      }
    } finally {
      ReactDOM.unmountComponentAtNode(div);
      div.remove();
    }
  }
});

it('keeps the person link callback separate from the card click', () => {
  const div = document.createElement('div');
  document.body.appendChild(div);
  const tree = {
    id: 'manager',
    person: {
      name: 'Alex Morgan',
      title: 'Director',
      department: 'Operations',
      reports: 1,
      avatar: '',
      hasImage: true,
      link: '#manager',
    },
    isHighlight: true,
  };
  const onLinkClick = jest.fn((datum, event) => event.preventDefault());
  const onCardClick = jest.fn();

  try {
    ReactDOM.render(
      <OrgChart
        tree={tree}
        includeFields={{ department: true }}
        onPersonLinkClick={onLinkClick}
        onPersonClick={onCardClick}
        shouldResize={false}
      />,
      div
    );

    const card = div.querySelector('.org-chart-node');
    expect(card.querySelector('.org-chart-node-highlight')).not.toBeNull();
    expect(card.querySelector('.org-chart-person-highlight')).not.toBeNull();
    expect(card.querySelector('.org-chart-node-primary-detail').textContent)
      .toBe('');
    expect(card.querySelector('.org-chart-node-secondary-detail').textContent)
      .toBe('Operations');

    card.querySelector('.org-chart-node-link').dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true })
    );
    expect(onLinkClick).toHaveBeenCalledTimes(1);
    expect(onLinkClick.mock.calls[0][0]).toBe(tree);
    expect(onCardClick).not.toHaveBeenCalled();
  } finally {
    ReactDOM.unmountComponentAtNode(div);
    div.remove();
  }
});

it('invokes the department people action without toggling the card', () => {
  const div = document.createElement('div');
  document.body.appendChild(div);
  const tree = {
    id: 'operations',
    department: {
      name: 'Operations',
      code: '  OPS-100  ',
      showPeopleIcon: true,
      childCount: 1,
      link: '#old-department-link',
    },
    isHighlight: true,
    children: [{ id: 'facilities', department: { name: 'Facilities' } }],
  };
  const onPeopleClick = jest.fn();
  const onCardClick = jest.fn();

  try {
    ReactDOM.render(
      <DepartmentOrgChart
        tree={tree}
        onDepartmentPeopleClick={onPeopleClick}
        onDepartmentClick={onCardClick}
        shouldResize={false}
      />,
      div
    );

    const card = div.querySelector('#operations').parentNode;
    const action = card.querySelector('.org-chart-department-people');
    expect(card.querySelector('.org-chart-node-highlight')).not.toBeNull();
    expect(card.querySelector('.org-chart-department-code').textContent)
      .toBe('OPS-100');
    expect(card.querySelector('.org-chart-node-link')).toBeNull();
    expect(action.tagName.toLowerCase()).toBe('g');
    expect(action.getAttribute('role')).toBe('button');
    expect(action.getAttribute('tabindex')).toBe('0');
    expect(action.getAttribute('aria-label')).toBe('View people in Operations');
    expect(action.querySelector('.org-chart-department-people-icon')
      .getAttribute('stroke')).toBe('#767676');
    expect(action.querySelector('.org-chart-department-people-icon rect')
      .getAttribute('fill')).toBe('transparent');
    expect(action.querySelector('.org-chart-department-people-icon rect')
      .getAttribute('stroke')).toBe('none');
    expect(action.querySelectorAll('.org-chart-department-people-icon circle'))
      .toHaveLength(1);

    action.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(onPeopleClick).toHaveBeenCalledTimes(1);
    expect(onPeopleClick.mock.calls[0][0]).toBe(tree);
    expect(onPeopleClick.mock.calls[0][1].defaultPrevented).toBe(true);
    expect(onCardClick).not.toHaveBeenCalled();
    expect(tree.children).toHaveLength(1);

    action.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Enter', bubbles: true, cancelable: true,
    }));
    expect(onPeopleClick).toHaveBeenCalledTimes(2);
  } finally {
    ReactDOM.unmountComponentAtNode(div);
    div.remove();
  }
});

it('expands and collapses loaded children in both charts', () => {
  const charts = [
    {
      Component: OrgChart,
      tree: {
        id: 'manager',
        person: { name: 'Alex', reports: 1, avatar: '', hasImage: true },
        children: [
          {
            id: 'employee',
            person: { name: 'Jamie', reports: 0, avatar: '', hasImage: true },
          },
        ],
      },
    },
    {
      Component: DepartmentOrgChart,
      tree: {
        id: 'operations',
        department: { name: 'Operations', childCount: 1 },
        children: [
          { id: 'facilities', department: { name: 'Facilities' } },
        ],
      },
    },
  ];

  for (const { Component, tree } of charts) {
    const div = document.createElement('div');
    document.body.appendChild(div);

    try {
      ReactDOM.render(<Component tree={tree} shouldResize={false} />, div);
      const root = div.querySelector(`#${tree.id}`).parentNode;
      const click = () => root.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true })
      );

      expect(root.__data__).toBe(tree);
      expect(tree.children).toHaveLength(1);
      click();
      expect(tree.children).toBeFalsy();
      expect(tree._children).toHaveLength(1);

      click();
      expect(tree.children).toHaveLength(1);
      expect(tree._children).toBeNull();
    } finally {
      ReactDOM.unmountComponentAtNode(div);
      div.remove();
    }
  }
});

it('shows only the current branch and retains department counts on a loaded parent', async () => {
  const div = document.createElement('div');
  document.body.appendChild(div);
  const tree = {
    id: 'operations',
    department: { name: 'Operations', childCount: 1 },
    hasParent: true,
    children: [{ id: 'facilities', department: { name: 'Facilities' } }],
  };
  const loadParent = () => Promise.resolve({
    id: 'head-office',
    department: { name: 'Head Office', childCount: 2 },
    children: [
      { id: 'operations', department: { name: 'Operations' } },
      { id: 'finance', department: { name: 'Finance' } },
    ],
  });

  try {
    ReactDOM.render(
      <DepartmentOrgChart tree={tree} loadParent={loadParent} shouldResize={false} />,
      div
    );
    div.querySelector('#supervisorIcon').dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true })
    );
    await Promise.resolve();

    const count = id => div.querySelector(`#${id}`).parentNode
      .querySelector('.org-chart-node-count').textContent;
    expect(count('head-office')).toBe('2');
    expect(count('operations')).toBe('1');
    expect(div.querySelector('#facilities')).not.toBeNull();
    expect(div.querySelector('#finance')).toBeNull();
  } finally {
    ReactDOM.unmountComponentAtNode(div);
    div.remove();
  }
});

it('reuses text measurements until department content changes', () => {
  const div = document.createElement('div');
  document.body.appendChild(div);
  const tree = {
    id: 'operations',
    department: { name: 'Operations', childCount: 1 },
    children: [
      { id: 'facilities', department: { name: 'Facilities' } },
    ],
  };
  let config;
  let measurements = 0;
  SVGElement.prototype.getComputedTextLength = function() {
    measurements += 1;
    return this.textContent.length * 7;
  };

  try {
    ReactDOM.render(
      <DepartmentOrgChart
        tree={tree}
        onConfigChange={nextConfig => { config = nextConfig; }}
        shouldResize={false}
      />,
      div
    );

    expect(measurements).toBeGreaterThan(0);
    measurements = 0;
    config.render(config);
    expect(measurements).toBe(0);

    const oldHeight = Number(div.querySelector('rect.box').getAttribute('height'));
    tree.children[0].department.code = 'FACILITIES-WORKPLACE-MANAGEMENT-'.repeat(5);
    config.render(config);
    expect(measurements).toBeGreaterThan(0);

    const newHeight = Number(div.querySelector('rect.box').getAttribute('height'));
    const rootCount = div.querySelector('#operations').parentNode
      .querySelector('.org-chart-node-count tspan');
    expect(newHeight).toBeGreaterThan(oldHeight);
    expect(newHeight - Number(rootCount.getAttribute('y'))).toBeCloseTo(6.4);

    measurements = 0;
    tree.department.childCount = 12;
    config.render(config);
    expect(measurements).toBe(0);
    expect(rootCount.textContent).toBe('12');
    expect(Number(div.querySelector('rect.box').getAttribute('height'))).toBe(newHeight);
  } finally {
    ReactDOM.unmountComponentAtNode(div);
    div.remove();
  }
});

it('remeasures a person card when its details change', () => {
  const div = document.createElement('div');
  document.body.appendChild(div);
  const tree = {
    id: 'manager',
    person: {
      name: 'Alex Morgan',
      title: 'Manager',
      reports: 1,
      avatar: '',
      hasImage: true,
    },
  };
  let config;
  let measurements = 0;
  SVGElement.prototype.getComputedTextLength = function() {
    measurements += 1;
    return this.textContent.length * 7;
  };

  try {
    ReactDOM.render(
      <OrgChart
        tree={tree}
        onConfigChange={nextConfig => { config = nextConfig; }}
        shouldResize={false}
      />,
      div
    );

    measurements = 0;
    config.render(config);
    expect(measurements).toBe(0);

    tree.person.title = 'Senior Manager';
    config.render(config);
    expect(measurements).toBeGreaterThan(0);
    expect(div.querySelector('.org-chart-node-primary-detail').textContent).toBe('Senior Manager');

    const oldHeight = Number(div.querySelector('rect.box').getAttribute('height'));
    tree.person.title =
      'Senior Information Technology Support Specialist '.repeat(8).trim();
    config.render(config);
    const newHeight = Number(div.querySelector('rect.box').getAttribute('height'));
    const reportCount = div.querySelector('.org-chart-node-count tspan');
    expect(newHeight).toBeGreaterThan(oldHeight);
    expect(newHeight - Number(reportCount.getAttribute('y'))).toBeCloseTo(6.4);
  } finally {
    ReactDOM.unmountComponentAtNode(div);
    div.remove();
  }
});

it('keeps the child-loading indicator inside both card types', async () => {
  const charts = [
    {
      Component: OrgChart,
      tree: {
        id: 'manager',
        person: {
          name: 'Alex Morgan',
          title: 'Manager',
          reports: 1,
          avatar: '',
          hasImage: true,
        },
        hasChild: true,
      },
      child: {
        id: 'employee',
        person: { name: 'Jamie', entity: 'Example Entity', reports: 0, avatar: '', hasImage: true },
      },
    },
    {
      Component: DepartmentOrgChart,
      tree: {
        id: 'operations',
        department: { name: 'Operations', childCount: 1 },
        hasChild: true,
      },
      child: { id: 'facilities', department: { name: 'Facilities' } },
    },
  ];

  for (const { Component, tree, child } of charts) {
    const div = document.createElement('div');
    document.body.appendChild(div);
    let resolveChildren;
    const loadChildren = () => new Promise(resolve => {
      resolveChildren = resolve;
    });
    const renderChart = options => ReactDOM.render(
      <Component tree={tree} loadChildren={loadChildren} shouldResize={false} {...options} />,
      div
    );

    try {
      renderChart();

      const card = div.querySelector('.org-chart-node');
      card.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

      const spinner = card.querySelector('.org-chart-loading');
      const transform = spinner.getAttribute('transform');
      const centerY = Number(transform.match(/translate\(0,([^)]+)\)/)[1]);
      const circle = spinner.querySelector('circle');
      const bottom = centerY + Number(circle.getAttribute('cy')) +
        Number(circle.getAttribute('r'));
      const cardHeight = Number(card.querySelector('rect.box').getAttribute('height'));
      expect(bottom).toBeLessThan(cardHeight);

      if (Component === OrgChart) renderChart({ includeFields: { entity: true } });
      resolveChildren([child]);
      resolveChildren = null;
      await Promise.resolve();
      expect(div.querySelector(`#${child.id}`)).not.toBeNull();
      if (Component === OrgChart) {
        const childCard = div.querySelector(`#${child.id}`).parentNode;
        expect(childCard.querySelector('[data-field="entity"]').textContent).toBe('Example Entity');
        expect(card.querySelector('[data-field="title"]').style.display).toBe('none');
      }
      expect(card.querySelector('.org-chart-loading')).toBeNull();
      expect(card.querySelector('.org-chart-node-count').style.visibility).toBe('');
    } finally {
      if (resolveChildren) {
        resolveChildren([]);
        await Promise.resolve();
      }
      ReactDOM.unmountComponentAtNode(div);
      div.remove();
    }
  }
});
