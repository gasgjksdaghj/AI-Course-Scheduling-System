import { RouteRecordRaw } from 'vue-router';
import { Layout } from '@/router/constant';
import { DashboardOutlined } from '@vicons/antd';
import { renderIcon } from '@/utils/index';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/data',
    name: 'Data',
    component: Layout,
    meta: {
      sort: 2,
      isRoot: true,
      activeMenu: 'data_index',
      icon: renderIcon(DashboardOutlined),
      permissions: ['admin'],
    },
    children: [
      {
        path: 'index',
        name: `data_index`,
        meta: {
          title: '数据管理',
          activeMenu: 'data_index',
        },
        component: () => import('@/views/data/index.vue'),
      },
    ],
  },
];

export default routes;
