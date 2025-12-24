import { RouteRecordRaw } from 'vue-router';
import { Layout } from '@/router/constant';
import { OptionsSharp } from '@vicons/ionicons5';
import { renderIcon } from '@/utils/index';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/system',
    name: 'System',
    redirect: '/system/basic',
    component: Layout,
    meta: {
      title: '系统设置',
      icon: renderIcon(OptionsSharp),
      permissions: ['admin'],
      sort: 1,
    },
    children: [
      {
        path: 'basic',
        name: 'system_basic',
        meta: {
          title: '基础参数配置',
        },
        component: () => import('@/views/system/basic/index.vue'),
      },
      {
        path: 'role',
        name: 'system_role',
        meta: {
          title: '用户权限配置',
        },
        component: () => import('@/views/system/role/index.vue'),
      },
      {
        path: 'data',
        name: 'system_data',
        meta: {
          title: '数据备份与还原',
        },
        component: () => import('@/views/system/data/index.vue'),
      },
      {
        path: 'log',
        name: 'system_log',
        meta: {
          title: '系统日志查看',
        },
        component: () => import('@/views/system/log/index.vue'),
      },
    ],
  },
];

export default routes;