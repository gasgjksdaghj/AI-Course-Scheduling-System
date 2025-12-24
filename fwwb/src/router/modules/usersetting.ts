import { RouteRecordRaw } from 'vue-router';
import { Layout } from '@/router/constant';
import { SettingOutlined } from '@vicons/antd';
import { renderIcon } from '@/utils/index';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/home',
    name: 'home',
    component: Layout,
    meta: {
      isRoot: true,
      activeMenu: 'setting',
      icon: renderIcon(SettingOutlined),
      permissions: ['user'],
      sort: 0,
    },
    children: [
      {
        path: 'index',
        name: 'setting',
        meta: {
          title: '个人设置',
        },
        component: () => import('@/views/usersetting/index.vue'),
      },
    ],
  },
];

export default routes;
