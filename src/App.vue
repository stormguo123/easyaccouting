<template>
  <el-config-provider>
    <div class="phone-shell" :style="themeStyle">
      <router-view />
      <nav v-if="!isAuthPage" class="tabbar">
        <button class="tab-item" :class="{ active: isActive('/home') }" @click="go('/home')">
          <el-icon><Tickets /></el-icon>
          <span>明细</span>
        </button>
        <button class="tab-item" :class="{ active: isActive('/report') }" @click="go('/report')">
          <el-icon><PieChart /></el-icon>
          <span>报表</span>
        </button>
        <button class="tab-item tab-center" @click="go('/ledger')">
          <el-icon class="center-icon"><Plus /></el-icon>
          <span>记一笔</span>
        </button>
        <button class="tab-item" :class="{ active: isActive('/category') }" @click="go('/category')">
          <el-icon><Grid /></el-icon>
          <span>分类</span>
        </button>
        <button class="tab-item" :class="{ active: isActive('/profile') }" @click="go('/profile')">
          <el-icon><User /></el-icon>
          <span>我的</span>
        </button>
      </nav>
      <div v-if="securityStore.locked && !isAuthPage" class="lock-mask">
        <div class="lock-card">
          <h3>应用已锁定</h3>
          <p>请输入 PIN 继续使用</p>
          <el-input
            v-model="unlockPin"
            type="password"
            show-password
            maxlength="12"
            placeholder="请输入 PIN"
            @keyup.enter="unlockApp"
          />
          <el-button type="primary" @click="unlockApp">解锁</el-button>
        </div>
      </div>
    </div>
  </el-config-provider>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Grid, PieChart, Plus, Tickets, User } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { useThemeStore } from './stores/theme.store';
import { useSecurityStore } from './stores/security.store';

const route = useRoute();
const router = useRouter();
const themeStore = useThemeStore();
const securityStore = useSecurityStore();
const unlockPin = ref('');
let lockTimer: number | null = null;
const isAuthPage = computed(() => route.path === '/auth');

onMounted(() => {
  if (themeStore.setting.darkMode || themeStore.setting.themeKey === 'dark-night') {
    document.documentElement.classList.add('dark-night');
  }
});

onBeforeUnmount(() => {
  unbindActivity();
  if (lockTimer !== null) {
    window.clearTimeout(lockTimer);
    lockTimer = null;
  }
});

const themeStyle = computed(() => ({
  '--primary': themeStore.palette.primary,
  '--primary-soft': themeStore.palette.primarySoft,
  '--accent': themeStore.palette.accent,
  '--accent-soft': themeStore.palette.accentSoft,
}));

watch(
  () => themeStore.palette.primary,
  (primary) => {
    document.documentElement.style.setProperty('--el-color-primary', primary);
  },
  { immediate: true },
);

function go(path: string) {
  if (isAuthPage.value) return;
  if (securityStore.locked) return;
  if (route.path !== path) router.push(path);
}

function isActive(path: string): boolean {
  return route.path === path;
}

function unlockApp() {
  if (!securityStore.verifyPin(unlockPin.value)) {
    ElMessage.error('PIN 不正确');
    return;
  }
  securityStore.unlock();
  unlockPin.value = '';
  resetAutoLock();
}

function bindActivity() {
  window.addEventListener('click', resetAutoLock);
  window.addEventListener('keydown', resetAutoLock);
  window.addEventListener('touchstart', resetAutoLock);
}

function unbindActivity() {
  window.removeEventListener('click', resetAutoLock);
  window.removeEventListener('keydown', resetAutoLock);
  window.removeEventListener('touchstart', resetAutoLock);
}

function resetAutoLock() {
  if (!securityStore.isPinEnabled || securityStore.locked) return;
  if (lockTimer !== null) {
    window.clearTimeout(lockTimer);
  }
  lockTimer = window.setTimeout(
    () => securityStore.lock(),
    securityStore.setting.autoLockMinutes * 60 * 1000,
  );
}

watch(
  () => securityStore.isPinEnabled,
  (enabled) => {
    if (!enabled) {
      securityStore.unlock();
      unbindActivity();
      if (lockTimer !== null) {
        window.clearTimeout(lockTimer);
        lockTimer = null;
      }
      return;
    }
    securityStore.lock();
    bindActivity();
    resetAutoLock();
  },
  { immediate: true },
);
</script>

<style scoped>
.tabbar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: min(420px, 100%);
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  background: #fff;
  border-top: 1px solid #e8ecf4;
  padding: 10px 8px 14px;
  z-index: 10;
}

.tab-item {
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 11px;
  line-height: 1.1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-height: 46px;
}

.tab-item :deep(.el-icon) {
  font-size: 19px;
}

.tab-item.active {
  color: var(--primary);
  font-weight: 600;
}

.tab-center {
  margin-top: -26px;
  margin-inline: 4px;
  border-radius: 24px;
  height: 48px;
  color: #fff;
  font-weight: 600;
  background: var(--primary);
  box-shadow: 0 6px 16px rgba(13, 74, 122, 0.25);
}

.tab-center :deep(.el-icon) {
  font-size: 20px;
}

.center-icon {
  margin-bottom: -1px;
}

.lock-mask {
  position: fixed;
  inset: 0;
  z-index: 120;
  background: rgba(7, 16, 29, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.lock-card {
  width: min(320px, 100%);
  background: #fff;
  border-radius: 14px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lock-card h3 {
  margin: 0;
  font-size: 18px;
  color: #152033;
}

.lock-card p {
  margin: 0;
  color: #51617f;
  font-size: 13px;
}
</style>
