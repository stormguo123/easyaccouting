<template>
  <div class="auth-page">
    <div class="auth-card">
      <h2>记账系统</h2>
      <p class="sub">{{ authStore.hasRegistered ? '请登录后继续使用' : '首次使用，请先注册账号' }}</p>

      <el-segmented v-model="mode" :options="modeOptions" block />

      <el-form label-width="92px" class="form">
        <template v-if="mode === 'register'">
          <el-form-item label="账号">
            <el-input v-model="registerForm.username" maxlength="24" />
          </el-form-item>
          <el-form-item label="密码">
            <el-input v-model="registerForm.password" type="password" show-password maxlength="32" />
          </el-form-item>
          <el-form-item label="重复密码">
            <el-input v-model="registerForm.confirmPassword" type="password" show-password maxlength="32" />
          </el-form-item>
          <el-form-item label="找回问题">
            <el-input v-model="registerForm.recoveryQuestion" maxlength="40" placeholder="例如：我小学班主任姓名？" />
          </el-form-item>
          <el-form-item label="问题答案">
            <el-input v-model="registerForm.recoveryAnswer" maxlength="40" />
          </el-form-item>
          <el-button type="primary" class="submit" @click="submitRegister">注册并登录</el-button>
        </template>

        <template v-else-if="mode === 'login'">
          <el-form-item label="账号">
            <el-input v-model="loginForm.username" maxlength="24" />
          </el-form-item>
          <el-form-item label="密码">
            <el-input v-model="loginForm.password" type="password" show-password maxlength="32" @keyup.enter="submitLogin" />
          </el-form-item>
          <el-button type="primary" class="submit" @click="submitLogin">登录</el-button>
        </template>

        <template v-else>
          <el-form-item label="找回问题">
            <div class="question">{{ authStore.profile?.recoveryQuestion || '未设置找回问题' }}</div>
          </el-form-item>
          <el-form-item label="问题答案">
            <el-input v-model="recoverForm.answer" maxlength="40" />
          </el-form-item>
          <el-form-item label="新密码">
            <el-input v-model="recoverForm.newPassword" type="password" show-password maxlength="32" />
          </el-form-item>
          <el-form-item label="重复新密码">
            <el-input v-model="recoverForm.confirmNewPassword" type="password" show-password maxlength="32" />
          </el-form-item>
          <el-button type="primary" class="submit" @click="submitRecover">重置密码</el-button>
        </template>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth.store';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const mode = ref<'login' | 'register' | 'recover'>(authStore.hasRegistered ? 'login' : 'register');
const modeOptions = computed(() => [
  { label: '登录', value: 'login', disabled: !authStore.hasRegistered },
  { label: '注册', value: 'register' },
  { label: '找回密码', value: 'recover', disabled: !authStore.hasRegistered },
]);

const registerForm = ref({
  username: '',
  password: '',
  confirmPassword: '',
  recoveryQuestion: '',
  recoveryAnswer: '',
});
const loginForm = ref({
  username: '',
  password: '',
});
const recoverForm = ref({
  answer: '',
  newPassword: '',
  confirmNewPassword: '',
});

onMounted(() => {
  const queryMode = route.query.mode;
  if (queryMode === 'register' || queryMode === 'login' || queryMode === 'recover') {
    mode.value = queryMode;
  }
  if (!authStore.hasRegistered) {
    mode.value = 'register';
  }
});

function submitRegister() {
  const payload = registerForm.value;
  if (!payload.username.trim()) return ElMessage.warning('请输入账号');
  if (!payload.password) return ElMessage.warning('请输入密码');
  if (payload.password !== payload.confirmPassword) return ElMessage.warning('两次密码不一致');
  if (!payload.recoveryQuestion.trim()) return ElMessage.warning('请输入找回问题');
  if (!payload.recoveryAnswer.trim()) return ElMessage.warning('请输入问题答案');
  authStore.register({
    username: payload.username.trim(),
    password: payload.password,
    recoveryQuestion: payload.recoveryQuestion.trim(),
    recoveryAnswer: payload.recoveryAnswer.trim(),
    avatar: payload.username.trim().slice(0, 1) || '用',
  });
  ElMessage.success('注册成功');
  void router.replace('/home');
}

function submitLogin() {
  if (!authStore.hasRegistered) {
    mode.value = 'register';
    ElMessage.warning('请先注册');
    return;
  }
  if (!loginForm.value.username.trim() || !loginForm.value.password) {
    ElMessage.warning('请输入账号和密码');
    return;
  }
  const ok = authStore.login(loginForm.value.username.trim(), loginForm.value.password);
  if (!ok) {
    ElMessage.error('账号或密码错误');
    return;
  }
  ElMessage.success('登录成功');
  void router.replace('/home');
}

function submitRecover() {
  if (!authStore.profile) {
    ElMessage.warning('请先注册账号');
    mode.value = 'register';
    return;
  }
  if (!recoverForm.value.answer.trim()) return ElMessage.warning('请输入问题答案');
  if (!recoverForm.value.newPassword) return ElMessage.warning('请输入新密码');
  if (recoverForm.value.newPassword !== recoverForm.value.confirmNewPassword) {
    return ElMessage.warning('两次新密码不一致');
  }
  const ok = authStore.resetPasswordByRecovery(recoverForm.value.answer.trim(), recoverForm.value.newPassword);
  if (!ok) {
    ElMessage.error('问题答案不正确');
    return;
  }
  ElMessage.success('密码重置成功，请登录');
  mode.value = 'login';
}
</script>

<style scoped>
.auth-page {
  min-height: calc(100vh - 20px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 12px;
  background: var(--bg);
}

.auth-card {
  width: min(380px, 100%);
  background: #fff;
  border-radius: 14px;
  padding: 16px 14px;
  box-shadow: 0 10px 30px rgba(16, 35, 56, 0.08);
}

.auth-card h2 {
  margin: 0;
  font-size: 22px;
  color: #16253c;
}

.sub {
  margin: 6px 0 14px;
  color: #60708d;
  font-size: 13px;
}

.form {
  margin-top: 12px;
}

.submit {
  width: 100%;
}

.question {
  color: #1f304a;
  font-size: 13px;
}
</style>
