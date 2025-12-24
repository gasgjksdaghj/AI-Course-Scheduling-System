import { RouteRecordRaw } from 'vue-router';
import { Layout } from '@/router/constant';
import { DesktopOutline } from '@vicons/ionicons5';
import { renderIcon } from '@/utils/index';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/home',
    name: 'home',
    component: Layout,
    meta: {
      isRoot: true,
      permissions: ['admin'],
      activeMenu: 'home',
      icon: renderIcon(DesktopOutline),
      sort: 0,
    },
    children: [
      {
        path: 'index',
        name: `home`,
        meta: {
          title: '主界面',
          activeMenu: 'home',
        },
        component: () => import('@/views/home/index.vue'),
      },
    ],
  },
];

export default routes;
