import { RouteRecordRaw } from 'vue-router';
import { Layout } from '@/router/constant';
import { TableOutlined } from '@vicons/antd';
import { renderIcon } from '@/utils/index';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/schedule',
    name: 'Schedule',
    component: Layout,
    meta: {
      sort: 4,
      isRoot: true,
      activeMenu: 'schedule',
      permissions: ['admin'],
      icon: renderIcon(TableOutlined),
    },
    children: [
      {
        path: 'index',
        name: `schedule`,
        meta: {
          title: '课表展示',
        },
        component: () => import('@/views/schedule/index.vue'),
      },
    ],
  },
];

export default routes;
