import { RouteRecordRaw } from 'vue-router';
import { Layout } from '@/router/constant';
import { ProjectOutlined } from '@vicons/antd';
import { renderIcon } from '@/utils/index';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/arrange',
    name: 'Arrange',
    component: Layout,
    meta: {
      sort: 3,
      isRoot: true,
      activeMenu: 'arrange',
      permissions: ['admin'],
      icon: renderIcon(ProjectOutlined),
    },
    children: [
      {
        path: 'index',
        name: `arrange`,
        meta: {
          title: '排课管理',
          activeMenu: 'arrange',
        },
        component: () => import('@/views/arrange/index.vue'),
      },
      {
        path: 'start_arrange',
        name: 'start_arrange',
        meta: {
          title: '基础详情',
          hidden: true,
          activeMenu: 'arrange',
        },
        component: () => import('@/views/arrange/arrange.vue'),
      },
    ],
  },
];

export default routes;