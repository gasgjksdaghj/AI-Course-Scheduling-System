import { RouteRecordRaw } from 'vue-router';
import { Layout } from '@/router/constant';
import { ProfileOutlined } from '@vicons/antd';
import { renderIcon } from '@/utils/index';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/feedback',
    name: 'Feedback',
    component: Layout,
    meta: {
      isRoot: true,
      activeMenu: 'feedback',
      icon: renderIcon(ProfileOutlined), // 使用交换图标
      permissions: ['user'],
      sort: 2,
    },
    children: [
      {
        path: 'index',
        name: 'feedback',
        meta: {
          title: '资源管理和反馈',
        },
        component: () => import('@/views/userfeedback/index.vue'),
      },
    ],
  },
];

export default routes;