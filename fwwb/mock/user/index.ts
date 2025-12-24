import Mock from 'mockjs';
import { resultSuccess } from '../_util';
import { defineMock } from '@alova/mock';

const Random = Mock.Random;

const token = Random.string('upper', 32, 32);

// 默认的 adminInfo
const adminInfo = {
  userId: '1',
  username: 'admin',
  realName: 'Admin',
  avatar: Random.image(),
  desc: 'manager',
  token,
  permissions: [
    {
      label: '管理员权限',
      value: 'admin',
    },
  ],
};

// 非 admin 用户的 adminInfo
const nonAdminInfo = {
  userId: '2',
  username: 'user',
  realName: 'User',
  avatar: Random.image(),
  desc: 'user',
  token,
  permissions: [{
    label: '用户权限',
    value: 'user',
  },], 
};

export default defineMock({
  '[POST]/api/login': () => resultSuccess({ token }),

  '/api/admin_info': () => {
    // 从 sessionStorage 中获取 username
    const username = sessionStorage.getItem('username');

    // 根据 username 决定返回的 adminInfo
    if (username === 'admin') {
      return resultSuccess(adminInfo);
    } else {
      return resultSuccess(nonAdminInfo);
    }
  },
});