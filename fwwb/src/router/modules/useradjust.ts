import { RouteRecordRaw } from 'vue-router';
import { Layout } from '@/router/constant';
import { SwapOutlined } from '@vicons/antd'; // 引入交换图标
import { renderIcon } from '@/utils/index';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/adjust',
    name: 'Adjust',
    component: Layout,
    meta: {
      isRoot: true,
      activeMenu: 'adjust',
      icon: renderIcon(SwapOutlined), // 使用交换图标
      permissions: ['user'],
      sort: 2,
    },
    children: [
      {
        path: 'index',
        name: 'adjust',
        meta: {
          title: '智能调课',
        },
        component: () => import('@/views/useradjust/index.vue'),
      },
    ],
  },
];

export default routes;