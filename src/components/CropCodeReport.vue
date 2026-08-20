<script setup>
  import { computed, onMounted, onUnmounted } from 'vue'
  import { useRoute } from 'vue-router'
  import CropCode from '@/storages/CropCode.json'
  import { assetPath } from '@/utils/assetPath'

  const route = useRoute()
  const cropCodeBuild = 'crop-code-20260715-refresh-1'
  const crop = computed(() => CropCode.find((item) => item.id === route.params.id) || CropCode[0])
  const qrSrc = computed(() => assetPath(`/crop-qrcodes/${crop.value.id}.png`))

  onMounted(() => {
    document.title = '作物码系统'
  })

  onUnmounted(() => {
    document.title = '一生一码智评系统'
  })
</script>

<template>
  <main class="crop-code-page" :data-build="cropCodeBuild">
    <section class="crop-hero">
      <div class="hero-copy">
        <span class="eyebrow">作物溯源</span>
        <h1>{{ crop.cropName }}</h1>
        <p>{{ crop.slogan }}</p>
        <div class="hero-tags">
          <span>{{ crop.batch }}</span>
          <span>{{ crop.area }}</span>
        </div>
      </div>
      <img class="hero-qr" :src="qrSrc" :alt="`${crop.cropName}作物码`" />
    </section>

    <section class="quick-facts">
      <article>
        <span>采摘批次</span>
        <strong>{{ crop.harvestBatch }}</strong>
      </article>
      <article>
        <span>品质状态</span>
        <strong>{{ crop.report }}</strong>
      </article>
      <article>
        <span>更新时间</span>
        <strong>{{ crop.updatedAt }}</strong>
      </article>
    </section>

    <section class="content-grid">
      <article class="crop-card environment-card">
        <div class="section-heading">
          <span>Environment</span>
          <h2>环境数据监测</h2>
        </div>
        <div class="env-grid">
          <div>
            <span>空气温度</span>
            <strong>{{ crop.environment.airTemperature }}</strong>
          </div>
          <div>
            <span>空气湿度</span>
            <strong>{{ crop.environment.airHumidity }}</strong>
          </div>
          <div>
            <span>光照强度</span>
            <strong>{{ crop.environment.light }}</strong>
          </div>
          <div>
            <span>土壤 pH 值</span>
            <strong>{{ crop.environment.soilPh }}</strong>
          </div>
        </div>
      </article>

      <article class="crop-card">
        <div class="section-heading">
          <span>Traceability</span>
          <h2>品质追溯</h2>
        </div>
        <div class="trace-list">
          <p><span>茶园地块</span>{{ crop.area }}</p>
          <p><span>采摘批次</span>{{ crop.harvestBatch }}</p>
          <p><span>检测报告</span>{{ crop.report }}</p>
          <p><span>认证信息</span>{{ crop.certification }}</p>
        </div>
      </article>

      <article class="crop-card timeline-card">
        <div class="section-heading">
          <span>Operation</span>
          <h2>农事操作记录</h2>
        </div>
        <div class="timeline">
          <div v-for="item in crop.operations" :key="`${item.date}-${item.name}`" class="timeline-item">
            <time>{{ item.date }} {{ item.time }}</time>
            <strong>{{ item.name }}</strong>
            <p>{{ item.detail }}</p>
          </div>
        </div>
      </article>

      <article class="crop-card">
        <div class="section-heading">
          <span>Edge Node</span>
          <h2>边缘计算节点</h2>
        </div>
        <div class="node-panel">
          <strong>{{ crop.edgeNode.code }}</strong>
          <p>部署学生：{{ crop.edgeNode.students }}</p>
          <p>控制策略：{{ crop.edgeNode.strategy }}</p>
          <p>平均响应时延：{{ crop.edgeNode.latency }}</p>
        </div>
      </article>
    </section>

    <section class="crop-card score-card">
      <div class="section-heading">
        <span>Digital Trust</span>
        <h2>数智可信画像</h2>
      </div>
      <div class="score-bars">
        <div v-for="item in crop.traceScores" :key="item.label" class="score-row">
          <span>{{ item.label }}</span>
          <div><i :style="{ width: `${item.value}%` }"></i></div>
          <strong>{{ item.value }}</strong>
        </div>
      </div>
    </section>

    <section class="brand-card">
      <p>{{ crop.brand.origin }}</p>
      <div>
        <a href="#" aria-label="查看作物溯源详情">{{ crop.brand.purchaseText }}</a>
        <span>已有 {{ crop.brand.likes }} 位消费者点赞</span>
      </div>
    </section>
  </main>
</template>

<style scoped>
  .crop-code-page {
    min-height: 100vh;
    padding: 18px;
    background:
      radial-gradient(circle at 12% 0%, rgba(89, 149, 79, 0.18), transparent 32%),
      linear-gradient(180deg, #f6f8f1 0%, #edf3e7 42%, #f8faf4 100%);
    color: #1e2a20;
    font-family: "Lato", "Microsoft YaHei", sans-serif;
  }

  .crop-hero {
    position: relative;
    overflow: hidden;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 112px;
    gap: 18px;
    align-items: center;
    max-width: 980px;
    margin: 0 auto 14px;
    padding: 24px;
    border: 1px solid rgba(46, 93, 62, 0.18);
    border-radius: 22px;
    background:
      linear-gradient(135deg, rgba(28, 70, 49, 0.94), rgba(33, 105, 77, 0.84)),
      url("/header-agri-iot.jpg") center / cover;
    box-shadow: 0 22px 52px rgba(36, 69, 50, 0.18);
    color: #f8fff3;
  }

  .crop-hero::after {
    content: "";
    position: absolute;
    inset: auto 0 0;
    height: 48%;
    background: linear-gradient(180deg, transparent, rgba(12, 38, 24, 0.38));
    pointer-events: none;
  }

  .hero-copy,
  .hero-qr {
    position: relative;
    z-index: 1;
  }

  .eyebrow {
    display: inline-flex;
    margin-bottom: 10px;
    color: #a9ead1;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .crop-hero h1 {
    margin: 0;
    font-size: clamp(32px, 8vw, 56px);
    line-height: 1.05;
    letter-spacing: 0;
  }

  .crop-hero p {
    margin: 12px 0 0;
    color: rgba(248, 255, 243, 0.84);
    font-size: 15px;
  }

  .hero-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 18px;
  }

  .hero-tags span {
    padding: 8px 11px;
    border: 1px solid rgba(214, 240, 194, 0.22);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.1);
    font-size: 12px;
    color: rgba(248, 255, 243, 0.9);
  }

  .hero-qr {
    width: 112px;
    height: 112px;
    padding: 8px;
    border-radius: 18px;
    background: #ffffff;
    object-fit: contain;
    box-shadow: 0 16px 36px rgba(0, 0, 0, 0.26);
  }

  .quick-facts,
  .content-grid,
  .score-card,
  .brand-card {
    max-width: 980px;
    margin-right: auto;
    margin-left: auto;
  }

  .quick-facts {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    margin-bottom: 14px;
  }

  .quick-facts article,
  .crop-card,
  .brand-card {
    border: 1px solid rgba(57, 94, 65, 0.14);
    border-radius: 18px;
    background: rgba(255, 255, 255, 0.78);
    box-shadow: 0 14px 34px rgba(41, 68, 48, 0.08);
    backdrop-filter: blur(10px);
  }

  .quick-facts article {
    padding: 14px 16px;
  }

  .quick-facts span,
  .trace-list span,
  .env-grid span,
  .score-row span {
    color: #687866;
    font-size: 12px;
  }

  .quick-facts strong {
    display: block;
    margin-top: 5px;
    color: #263525;
    font-size: 15px;
    line-height: 1.35;
  }

  .content-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .crop-card {
    padding: 18px;
  }

  .environment-card,
  .timeline-card {
    grid-column: span 1;
  }

  .section-heading {
    margin-bottom: 16px;
  }

  .section-heading span {
    color: #2e8a70;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .section-heading h2 {
    margin: 5px 0 0;
    color: #1f2f21;
    font-size: 20px;
    line-height: 1.2;
  }

  .env-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .env-grid div {
    padding: 13px;
    border-radius: 14px;
    background: #eef5e8;
  }

  .env-grid strong {
    display: block;
    margin-top: 8px;
    color: #16351f;
    font-size: 22px;
  }

  .trace-list {
    display: grid;
    gap: 10px;
  }

  .trace-list p {
    display: flex;
    justify-content: space-between;
    gap: 14px;
    margin: 0;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(57, 94, 65, 0.12);
    color: #263525;
    line-height: 1.45;
  }

  .timeline {
    display: grid;
    gap: 14px;
  }

  .timeline-item {
    position: relative;
    padding-left: 18px;
    border-left: 2px solid rgba(58, 142, 105, 0.28);
  }

  .timeline-item::before {
    content: "";
    position: absolute;
    left: -6px;
    top: 2px;
    width: 10px;
    height: 10px;
    border-radius: 999px;
    background: #2e8a70;
  }

  .timeline-item time {
    color: #74836f;
    font-size: 12px;
  }

  .timeline-item strong {
    display: block;
    margin-top: 5px;
    color: #1e2a20;
    font-size: 16px;
  }

  .timeline-item p,
  .node-panel p {
    margin: 6px 0 0;
    color: #596956;
    line-height: 1.6;
  }

  .node-panel {
    padding: 15px;
    border-radius: 16px;
    background: linear-gradient(135deg, #edf5e8, #f7fbf1);
  }

  .node-panel strong {
    color: #1c5b46;
    font-size: 18px;
  }

  .score-card {
    margin-top: 14px;
  }

  .score-bars {
    display: grid;
    gap: 12px;
  }

  .score-row {
    display: grid;
    grid-template-columns: 80px minmax(0, 1fr) 34px;
    gap: 10px;
    align-items: center;
  }

  .score-row div {
    overflow: hidden;
    height: 9px;
    border-radius: 999px;
    background: #dce8d5;
  }

  .score-row i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #69a95d, #27a68d);
  }

  .score-row strong {
    text-align: right;
    color: #1c5b46;
  }

  .brand-card {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    margin-top: 14px;
    padding: 18px;
    align-items: center;
  }

  .brand-card p {
    margin: 0;
    color: #263525;
    font-weight: 800;
  }

  .brand-card div {
    display: grid;
    justify-items: end;
    gap: 6px;
  }

  .brand-card a {
    color: #1b6c56;
    font-weight: 800;
    text-decoration: none;
  }

  .brand-card a:focus-visible {
    outline: 3px solid rgba(39, 166, 141, 0.32);
    outline-offset: 4px;
    border-radius: 8px;
  }

  .brand-card span {
    color: #687866;
    font-size: 13px;
  }

  @media (max-width: 760px) {
    .crop-code-page {
      padding: 12px;
    }

    .crop-hero {
      grid-template-columns: 1fr;
      padding: 22px;
    }

    .hero-qr {
      width: 132px;
      height: 132px;
    }

    .quick-facts,
    .content-grid {
      grid-template-columns: 1fr;
    }

    .trace-list p,
    .brand-card {
      display: grid;
      justify-content: stretch;
    }

    .brand-card div {
      justify-items: start;
    }
  }
</style>
