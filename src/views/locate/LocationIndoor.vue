<template>
  <div class="content location-indoor" style="width: 100%">
    <ul class="imags_ul" v-show="btnShow">
      <li>
        <el-tooltip
          class="item"
          effect="dark"
          :content="$t('LocationIndoor.search')"
          placement="left"
        >
          <el-image
            src="../../../static/search.png"
            style="width: 32px; height: 32px"
            @click="showSearch()"
          ></el-image>
        </el-tooltip>
      </li>
      <li>
        <el-popover
          v-model:visible="buildShow"
          placement="left-end"
          trigger="click"
          :width="260"
          :offset="14"
          popper-class="indoor-building-picker-popper"
          @show="showBuild()"
        >
          <template #reference>
            <span class="imags_ul-trigger">
              <el-tooltip
                class="item"
                effect="dark"
                :content="$t('LocationIndoor.Selectbuilding')"
                placement="left"
                :disabled="buildShow"
              >
                <el-image
                  src="../../../static/switch.png"
                  style="width: 32px; height: 32px"
                ></el-image>
              </el-tooltip>
            </span>
          </template>
          <div class="building-picker">
            <div class="building-picker-head">
              <span>{{ $t("LocationIndoor.Selectbuilding") }}</span>
              <em>{{ buildings.length }}</em>
            </div>
            <el-input
              v-if="buildings.length > 6"
              v-model="buildingKeyword"
              class="building-picker-search"
              size="small"
              clearable
              :prefix-icon="Search"
              :placeholder="$t('LocationIndoor.searchBuilding')"
            />
            <ul class="building-picker-list">
              <li
                v-for="item in filteredBuildings"
                :key="item.id"
                :class="{ 'is-active': item.id == isactive }"
                @click="pickBuilding(item.id)"
              >
                <el-icon class="building-picker-icon"><OfficeBuilding /></el-icon>
                <span class="building-picker-name">{{ item.building }}</span>
                <span class="building-picker-tag">{{ item.buildtypestr }}</span>
              </li>
              <li v-if="!filteredBuildings.length" class="is-empty">
                {{ $t("LocationIndoor.noMatchBuilding") }}
              </li>
            </ul>
          </div>
        </el-popover>
      </li>
      <li>
        <el-tooltip
          class="item"
          effect="dark"
          :content="$t('LocationIndoor.Viewdetails')"
          placement="left"
        >
          <el-image
            src="../../../static/detail.png"
            style="width: 32px; height: 32px"
            @click="showGround()"
          ></el-image>
        </el-tooltip>
      </li>
      <li>
        <el-tooltip
          class="item"
          effect="dark"
          :content="$t('LocationIndoor.Parameterconfiguration')"
          placement="left"
        >
          <el-image
            src="../../../static/edit.png"
            style="width: 32px; height: 32px"
            @click="showSetting()"
          ></el-image>
        </el-tooltip>
      </li>
    </ul>

    <div class="inputContent page-panel" style="display: flex; flex-wrap: wrap">
      <transition
        v-on:before-enter="beforeEnter"
        v-on:enter="enter"
        v-on:leave="leave"
        v-bind:css="false"
      >
        <el-form
          class="demo-form-inline"
          style="display: flex; white-space: nowrap; margin-left: 0"
          :model="searchLists"
          v-if="searchShow"
        >
          <el-form-item
            :label="$t('LocationIndoor.name')"
            style="display: flex; margin-left: 1%; margin-right: 2%"
          >
            <el-select
              clearable
              filterable
              remote
              :remote-method="remoteUserMethod"
              v-model="perDeveui"
              :placeholder="$t('LocationIndoor.Pleaseenter')"
              style="width: 100%"
            >
              <el-option
                v-for="item in userOptions"
                :key="item.maplabel"
                :label="item.username"
                :value="item.maplabel"
              >
                <span style="float: left">{{ item.username }}</span>
                <span style="float: right; color: #8492a6; font-size: 13px">{{
                  item.maplabel
                }}</span>
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            :label="$t('LocationIndoor.asset')"
            style="display: flex; margin-left: 1%; margin-right: 0"
          >
            <el-select
              clearable
              filterable
              remote
              :remote-method="remoteAssetMethod"
              v-model="assetDeveui"
              :placeholder="$t('LocationIndoor.Pleaseenter')"
            >
              <el-option
                v-for="item in assetOptions"
                :key="item.beaconid"
                :label="item.name"
                :value="item.beaconid"
              >
                <span style="float: left">{{ item.name }}</span>
                <span style="float: right; color: #8492a6; font-size: 13px">{{
                  item.beaconid
                }}</span>
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            :label="$t('LocationIndoor.carnumber')"
            style="display: flex; margin-left: 1%; margin-right: 2%"
            v-if="intoProjectType == 1"
          >
            <el-select
              clearable
              filterable
              remote
              :remote-method="remoteTBoxMethod"
              v-model="tboxDeveui"
              :placeholder="$t('LocationIndoor.Pleaseenter')"
            >
              <el-option
                v-for="item in tboxOptions"
                :key="item.maplabel"
                :label="item.sn"
                :value="item.maplabel"
              >
                <span style="float: left">{{ item.sn }}</span>
                <span style="float: right; color: #8492a6; font-size: 13px">{{
                  item.maplabel
                }}</span>
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item style="display: flex; margin-left: 1%">
            <el-button type="primary" class="query" @click="searchInfo()"
              >{{ $t("LocationIndoor.search") }}
            </el-button>
            <el-button type="primary" class="reset" @click="clearBtn()">{{
              $t("LocationIndoor.reset")
            }}</el-button>
            <el-button type="primary" class="reset" @click="goHis()">{{
              $t("Breadcrumb.Historicaltrack")
            }}</el-button>
          </el-form-item>
        </el-form>
      </transition>
    </div>

    <div
      :class="fullscreen ? 'fullscreen_containers' : 'containers'"
      style="width: 100%"
    >
      <div
        class="float_box"
        v-if="isAllData || isRoleData || isDepartmentData || isSosData"
      >
        <div v-if="isAllData" class="fb-section">
          <div class="fb-title">{{ $t("LocationIndoor.statistics") }}</div>
          <div class="all_num_box">
            <div class="all_num">
              <p class="all_num-value">{{ allPerson }}</p>
              <p class="all_num-label">{{ $t("LocationIndoor.Numpeople") }}</p>
            </div>
            <div class="all_num">
              <p class="all_num-value">{{ allCar }}</p>
              <p class="all_num-label">{{ $t("LocationIndoor.NumCar") }}</p>
            </div>
            <div class="all_num">
              <p class="all_num-value">{{ allAsste }}</p>
              <p class="all_num-label">{{ $t("LocationIndoor.Numassets") }}</p>
            </div>
          </div>
        </div>

        <div v-if="isRoleData" class="fb-section">
          <div class="fb-title">{{ $t("LocationIndoor.RoleStatistics") }}</div>
          <dv-capsule-chart :config="roleData" class="rloe_data" />
        </div>
        <div v-if="isDepartmentData" class="fb-section">
          <div class="fb-title">
            {{ $t("LocationIndoor.DepartmentStatistics") }}
          </div>
          <dv-capsule-chart :config="departmentData" class="department_data" />
        </div>
        <div v-if="isSosData" class="fb-section">
          <div class="fb-title">{{ $t("Breadcrumb.AlarmStatistics") }}</div>
          <dv-active-ring-chart :config="sosDatas" class="sosDatas_data" />
        </div>
      </div>

      <!-- 2D地图 -->
      <div
        v-show="mapTypes"
        class="mapConent page-panel"
        :class="{ 'is-map-hidden': !mapTypes }"
      >
        <div id="allmap" ref="map" class="allmap" :class="{ 'has-glb': glbSrc }">
          <IndoorGlbViewer v-if="glbSrc && mapTypes" :src="glbSrc"
            :get-features="getGlbFeatures" :get-fences="getGlbFences" :sos="sostype" @pick="openFeatureInfo" />
          <div class="indoor-filter-anchor">
            <transition
              v-on:before-enter="beforeEnter"
              v-on:enter="enter"
              v-on:leave="leave"
              v-bind:css="false"
            >
              <el-checkbox-group
                class="indoor-filter-panel"
                @change="changeSetting"
                v-if="settingShow"
                v-model="checkList"
              >
                <div class="indoor-filter-title">{{ $t("LocationIndoor.Parameterconfiguration") }}</div>
                <div class="indoor-filter-label">{{ $t("LocationIndoor.filterType") }}</div>
                <div class="indoor-filter-options is-type">
                  <el-checkbox
                    v-for="opt in filterTypeOptions"
                    :key="opt.value"
                    :value="opt.value"
                  >{{ $t(opt.label) }}</el-checkbox>
                </div>
                <div class="indoor-filter-label">{{ $t("LocationIndoor.filterTime") }}</div>
                <div class="indoor-filter-options is-time">
                  <el-checkbox
                    v-for="opt in filterTimeOptions"
                    :key="opt.value"
                    :value="opt.value"
                  >{{ $t(opt.label) }}</el-checkbox>
                </div>
              </el-checkbox-group></transition>
          </div>
          <!-- 楼栋选择 -->
          <div class="selectBuild" v-if="buildings.length">
            <el-select
              v-model="isactive"
              class="building-chip"
              :placeholder="$t('LocationIndoor.Selectbuilding')"
              @change="getGrounds"
              popper-class="location-indoor-building-select"
            >
              <template #prefix>
                <el-icon class="building-chip-icon"><OfficeBuilding /></el-icon>
              </template>
              <el-option
                v-for="item in buildings"
                :key="item.id"
                :label="item.building"
                :value="item.id"
              >
              </el-option>
            </el-select>
          </div>
          <transition
            v-on:before-enter="beforeEnter"
            v-on:enter="enter"
            v-on:leave="leave"
            v-bind:css="false"
          >
            <div class="statistics ground-stats" v-show="groundShow">
              <div
                v-show="
                  (tableData[0].num > 0 || tableData[1].num > 0) && showEcharts
                "
                class="statistics-charts"
              >
                <div class="ground-chart" id="echarts"></div>
                <div class="ground-chart" id="echarts1"></div>
                <div class="ground-chart" id="echarts2"></div>
                <div class="ground-chart" id="echarts3"></div>
              </div>
              <div
                class="show_echarts ground-stats-toggle"
                :class="{ 'is-disabled': !(tableData[0].num > 0 || tableData[1].num > 0) }"
                @click="showEchart()"
              >
                <span class="ground-stats-toggle-icon">{{
                  showEcharts ? "›" : "‹"
                }}</span>
                <span class="ground-stats-toggle-text">{{
                  $t("LocationIndoor.chartAnalysis")
                }}</span>
              </div>
              <div class="statistics-table-wrap">
                <div class="ground-stats-head">{{
                  $t("LocationIndoor.floorStats")
                }}</div>
                <el-table
                  class="device-table ground-stats-table"
                  :data="groundData"
                  max-height="300"
                  :cell-class-name="selectGrounds"
                  :summary-method="getSummaries"
                  show-summary
                >
                  <el-table-column
                    prop="name"
                    :label="$t('LocationIndoor.floor')"
                    min-width="80"
                  >
                  </el-table-column>
                  <el-table-column
                    prop="devnum"
                    :label="$t('LocationIndoor.Numpeople')"
                    min-width="65"
                  >
                  </el-table-column>
                  <el-table-column
                    prop="tboxnum"
                    :label="$t('LocationIndoor.NumCar')"
                    min-width="80"
                  >
                  </el-table-column>
                  <el-table-column
                    prop="assetnum"
                    :label="$t('LocationIndoor.Numassets')"
                    min-width="80"
                  >
                  </el-table-column>
                </el-table>
                <!-- <el-table
                  :data="tableData"
                  style="width: 100%; margin-bottom: 20px"
                  row-key="id"
                  border
                  :tree-props="{
                    children: 'children',
                    hasChildren: 'hasChildren',
                  }"
                >
                  <el-table-column
                    prop="name"
                    :label="$t('LocationIndoor.type')"
                    min-width="120"
                  >
                  </el-table-column>
                  <el-table-column
                    prop="num"
                    :label="$t('LocationIndoor.quantity')"
                    min-width="50"
                  >
                  </el-table-column>
                </el-table> -->
              </div>
            </div>
          </transition>
        </div>
        <!-- 楼层选择 -->
        <div class="selectGround">
          <div
            style="
              width: 42px;
              background-color: white;
              box-shadow: rgba(0, 0, 0, 0.3) 2px 2px 3px;
              border-radius: 2px;
            "
          >
            <div style="overflow: hidden" class="fm-layer-list">
              <div
                v-for="(item, index) in grounds"
                :key="item"
                @click="getBuildGroundLists(item)"
                :class="isactiveGround == item ? 'addclass' : ''"
              >
                <label
                  data-gid="2"
                  id="gid_24.99322021/3/1/11:04:43"
                  style="
                    display: inline-block;
                    text-align: center;
                    width: 42px;
                    height: 42px;
                    line-height: 42px;
                    margin: 0px;
                    cursor: pointer;
                    font-size: 0.8em;
                    font-weight: bold;
                    color: rgb(102, 102, 102);
                  "
                >
                  <span v-if="item > 0">F{{ item }}</span>
                  <span v-if="item < 0">B{{ -item }}</span>
                </label>
                <hr
                  v-show="grounds.length > 1 && index !== grounds.length - 1"
                  style="
                    height: 1px;
                    border-top: 1px solid rgba(153, 153, 153, 0.45);
                    border-right: none;
                    border-bottom: none;
                    border-left: none;
                    border-image: initial;
                    width: 60%;
                    margin: 0px 20%;
                  "
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 3D地图 -->
      <div
        v-show="!mapTypes"
        class="mapConentD page-panel"
        :class="{ 'is-map-hidden': mapTypes }"
      >
        <div id="fengMap" class="fengMap">
          <div class="indoor-filter-anchor is-3d">
            <transition
              v-on:before-enter="beforeEnter"
              v-on:enter="enter"
              v-on:leave="leave"
              v-bind:css="false"
            >
              <el-checkbox-group
                class="indoor-filter-panel"
                @change="changeSetting"
                v-if="settingShow"
                v-model="checkList"
              >
                <div class="indoor-filter-title">{{ $t("LocationIndoor.Parameterconfiguration") }}</div>
                <div class="indoor-filter-label">{{ $t("LocationIndoor.filterType") }}</div>
                <div class="indoor-filter-options is-type">
                  <el-checkbox
                    v-for="opt in filterTypeOptions"
                    :key="opt.value"
                    :value="opt.value"
                  >{{ $t(opt.label) }}</el-checkbox>
                </div>
                <div class="indoor-filter-label">{{ $t("LocationIndoor.filterTime") }}</div>
                <div class="indoor-filter-options is-time">
                  <el-checkbox
                    v-for="opt in filterTimeOptions"
                    :key="opt.value"
                    :value="opt.value"
                  >{{ $t(opt.label) }}</el-checkbox>
                </div>
              </el-checkbox-group></transition>
          </div>
          <!-- 楼栋选择 -->
          <div class="selectBuild selectBuild3d" v-if="buildings.length">
            <el-select
              v-model="isactive"
              class="building-chip"
              :placeholder="$t('LocationIndoor.Selectbuilding')"
              @change="getGrounds"
              popper-class="location-indoor-building-select"
            >
              <template #prefix>
                <el-icon class="building-chip-icon"><OfficeBuilding /></el-icon>
              </template>
              <el-option
                v-for="item in buildings"
                :key="item.id"
                :label="item.building"
                :value="item.id"
              >
              </el-option>
            </el-select>
          </div>
          <transition
            v-on:before-enter="beforeEnter"
            v-on:enter="enter"
            v-on:leave="leave"
            v-bind:css="false"
          >
            <div class="statistics statistics3d ground-stats" v-show="groundShow">
              <div
                v-show="
                  (tableData[0].num > 0 || tableData[1].num > 0) && showEcharts
                "
                class="statistics-charts"
              >
                <div class="ground-chart" id="echarts_3D"></div>
                <div class="ground-chart" id="echarts1_3D"></div>
                <div class="ground-chart" id="echarts2_3D"></div>
                <div class="ground-chart" id="echarts3_3D"></div>
              </div>
              <div
                class="show_echarts ground-stats-toggle"
                :class="{ 'is-disabled': !(tableData[0].num > 0 || tableData[1].num > 0) }"
                @click="showEchart()"
                v-if="tenantid_A != 'yvi0xfwr'"
              >
                <span class="ground-stats-toggle-icon">{{
                  showEcharts ? "›" : "‹"
                }}</span>
                <span class="ground-stats-toggle-text">{{
                  $t("LocationIndoor.chartAnalysis")
                }}</span>
              </div>
              <div class="statistics-table-wrap">
                <div class="ground-stats-head">{{
                  $t("LocationIndoor.floorStats")
                }}</div>
                <el-table
                  class="device-table ground-stats-table"
                  :data="groundData"
                  max-height="500"
                  :cell-class-name="selectGrounds"
                  :summary-method="getSummaries"
                  show-summary
                >
                  <el-table-column
                    prop="name"
                    :label="$t('LocationIndoor.floor')"
                    min-width="80"
                  >
                  </el-table-column>
                  <el-table-column
                    prop="devnum"
                    :label="$t('LocationIndoor.Numpeople')"
                    min-width="70"
                  >
                  </el-table-column>
                  <el-table-column
                    v-if="tenantid_A != 'yvi0xfwr'"
                    prop="tboxnum"
                    :label="$t('LocationIndoor.NumCar')"
                    min-width="60"
                  >
                  </el-table-column>
                  <el-table-column
                    v-if="tenantid_A != 'yvi0xfwr'"
                    prop="assetnum"
                    :label="$t('LocationIndoor.Numassets')"
                    min-width="50"
                  >
                  </el-table-column>
                </el-table>
                <!-- <el-table
                  v-if="tenantid_A != 'yvi0xfwr'"
                  :data="tableData"
                  style="width: 100%; margin-bottom: 20px"
                  row-key="id"
                  border
                  :tree-props="{
                    children: 'children',
                    hasChildren: 'hasChildren',
                  }"
                >
                  <el-table-column
                    prop="name"
                    :label="$t('LocationIndoor.type')"
                    min-width="120"
                  >
                  </el-table-column>
                  <el-table-column
                    prop="num"
                    :label="$t('LocationIndoor.quantity')"
                    min-width="50"
                  >
                  </el-table-column>
                </el-table> -->
              </div>
            </div>
          </transition>
        </div>
        <p class="indoor-map-tip">
          {{ $t("LocationIndoor.tet") }}
        </p>
      </div>
    </div>

    <!-- 点击地图上图标显示的内容 -->
    <el-dialog
      v-model="visible"
      :width="showBracelet ? '25%' : '20%'"
      class="Info_dialog indoor-info-dialog"
      :modal="false"
      :append-to-body="true"
      :destroy-on-close="false"
    >
      <!-- 左键显示内容的 -->
      <div id="popups" class="ol-popups">
        <div id="popup-contents">
          <ul v-show="devPer" class="container">
            <!-- 左上部分：图片 -->
            <div class="left-top">
              <el-image
                style="width: 100%; height: auto"
                :src="imagePer"
              ></el-image>
            </div>

            <!-- 右上部分：基本信息 -->
            <div class="right-top">
              <li class="goDev">
                {{ $t("locationoutdoor.name") }}
                <a @click="goStaff(username)">{{ username }}</a>
              </li>
              <el-divider class="divider"></el-divider>
              <li>{{ $t("locationoutdoor.age") }}{{ age }}</li>
              <el-divider class="divider"></el-divider>
              <li>{{ $t("locationoutdoor.sex") }}{{ sexstr }}</li>
              <el-divider class="divider"></el-divider>
              <li>{{ $t("locationoutdoor.worktype") }}{{ worktype }}</li>
              <el-divider class="divider"></el-divider>
              <li>{{ $t("locationoutdoor.department") }}{{ depart }}</li>
            </div>

            <!-- 下部：其余信息 -->
            <div class="bottom" v-if="showBracelet">
              <el-divider class="divider"></el-divider>
              <!-- 设备信息 -->
              <p class="bracelet_title">
                {{ $t("LocationIndoor.equipmentInfo") }}
              </p>
              <li class="goDev bracelet_dev">
                <span
                  >{{ $t("terminal.deveui") }}
                  <a @click="goDevs(maplabel)">{{ maplabel }}</a></span>
                <span v-if="battery"
                  >{{ $t("locationoutdoor.electricity") }}{{ battery }}%</span>
              </li>
              <!-- <el-divider class="divider"></el-divider> -->
              <li>{{ $t("terminal.Locationupdatetime1") }}{{ gpstime }}</li>

              <el-divider class="divider"></el-divider>
              <!-- 手环数据 -->
              <p class="bracelet_title">
                {{ $t("LocationIndoor.braceletData") }}
              </p>
              <li class="bracelet_dev">
                <span>{{ $t("terminal.deveui") }} {{ bracelet_eui }}</span>
                <span
                  >{{ $t("locationoutdoor.electricity")
                  }}{{ bracelet_soc }}%</span>
              </li>
              <!-- <el-divider class="divider"></el-divider> -->
              <li class="bracelet_dev">
                <span
                  >{{ $t("LocationIndoor.heartRate") }}{{ bracelet_rate }}</span>
                <span
                  >{{ $t("LocationIndoor.temperature")
                  }}{{ bracelet_tem }} °C</span>
                <span
                  >{{ $t("LocationIndoor.oxygen") }}{{ bracelet_oxygen }}</span>
              </li>
              <!-- <el-divider class="divider"></el-divider> -->
              <li>{{ $t("home.Dataupdatetime") }}{{ bracelet_time }}</li>
            </div>

            <!-- 下部：其余信息 -->
            <div class="bottom" v-else>
              <el-divider class="divider"></el-divider>
              <li>{{ $t("locationoutdoor.telephone") }}{{ tel }}</li>
              <el-divider class="divider"></el-divider>
              <li>{{ $t("locationoutdoor.cardno") }}{{ cardno }}</li>

              <el-divider class="divider" v-if="battery"></el-divider>
              <li v-if="battery">
                {{ $t("locationoutdoor.electricity") }}{{ battery }} %
              </li>

              <el-divider class="divider"></el-divider>
              <li class="goDev">
                {{ $t("terminal.deveui") }}
                <a @click="goDevs(maplabel)">{{ maplabel }}</a>
              </li>
              <el-divider class="divider"></el-divider>
              <li>{{ $t("terminal.Locationupdatetime1") }}{{ gpstime }}</li>
              <el-divider v-if="objectValue" class="divider"></el-divider>
              <li v-if="objectValue">{{ $t("terminal.direction") }}{{ objectValue }}</li>
            </div>
          </ul>

          <ul v-show="devAsset" class="container">
            <!-- 左上部分：图片 -->
            <div class="left-top">
              <el-image
                style="width: 100%; height: auto"
                :src="imageAsset"
              ></el-image>
            </div>
            <!-- 右上部分：基本信息 -->
            <div class="right-top">
              <li>{{ $t("locationoutdoor.AssetName") }}{{ assetName }}</li>
              <el-divider class="divider"></el-divider>
              <li>{{ $t("locationoutdoor.Assettype") }}{{ assetType }}</li>
              <el-divider class="divider"></el-divider>
              <li>{{ $t("locationoutdoor.Assetmodel") }}{{ assetModel }}</li>
            </div>

            <!-- 下部：其余信息 -->
            <div class="bottom">
              <el-divider class="divider"></el-divider>
              <li class="goDev">
                {{ $t("LocationIndoor.TagNo")
                }}<a @click="goBeacons(assetBeaconid)">{{ assetBeaconid }}</a>
              </li>
              <el-divider class="divider"></el-divider>
              <li>{{ $t("locationoutdoor.Department") }}{{ assetDepart }}</li>
              <el-divider class="divider"></el-divider>
              <li>{{ $t("locationoutdoor.User") }}{{ assetUser }}</li>
              <el-divider class="divider"></el-divider>
              <li>{{ $t("locationoutdoor.Time") }}{{ assetTime }}</li>
            </div>
          </ul>

          <ul v-show="devTBox">
            <el-image
              style="width: 150px; height: 150px"
              :src="imageTBox"
            ></el-image>
            <li>{{ $t("LocationIndoor.carnumber") }}{{ tboxName }}</li>
            <el-divider class="divider"></el-divider>
            <li>{{ $t("LocationIndoor.Vehicletype") }}{{ tboxType }}</li>
            <el-divider class="divider"></el-divider>
            <li class="goDev">
              {{ $t("LocationIndoor.TagNo")
              }}<a @click="goDevs(tboxMaplabel)">{{ tboxMaplabel }}</a>
            </li>
            <el-divider class="divider"></el-divider>
            <li>{{ $t("LocationIndoor.Time") }}{{ tboxTime }}</li>
            <el-divider class="divider"></el-divider>
          </ul>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import fengmap from "fengmap/build/fengmap.map.min";
import "fengmap/build/fengmap.plugin.ui.min";
import "fengmap/build/fengmap.plugin.markers.min";
import "fengmap/build/toolBarStyle.css";
import { applyFengmapLocalLoad } from "../../utils/fengmapAssets";
import { markRaw } from "vue";
import host from "../../host";
import IndoorGlbViewer from "../../components/IndoorGlbViewer.vue";
import { indoorDeviceIcon } from "../../utils/indoorDeviceIcon";
import { component as Fullscreen } from "vue-fullscreen";

/** Vue3 Proxy 会破坏 fengmap WebGL 节点（modelViewMatrix / center.set），标记并修正 renderNode */
function patchFengmapRenderNode(marker) {
  if (
    !marker ||
    marker.__patchedRenderNode ||
    typeof marker.getRenderNode !== "function"
  ) {
    return marker;
  }
  const originalGetRenderNode = marker.getRenderNode.bind(marker);
  marker.getRenderNode = function getCompositeRenderNode() {
    const node = originalGetRenderNode();
    if (node && node.center && typeof node.center.set === "function") {
      return node;
    }
    const child = node && node.children && node.children[0];
    if (child && child.center && typeof child.center.set === "function") {
      return child;
    }
    return node;
  };
  marker.__patchedRenderNode = true;
  return marker;
}

function keepFengmapRaw(obj) {
  return obj ? markRaw(patchFengmapRenderNode(obj)) : obj;
}

import {
  getBuildingByProjectid,
  getGroundList,
  getGround,
  getBuildGroundList,
  getMemberNameId,
  getTboxSnId,
  getLastDevGps,
  getDevGpsOne,
  getAssetName,
  getMemberInformation,
  getTboxOne,
  getAssetOne,
  getMapidByBuildid,
  getCountNum,
  getWarnNumList,
  getFenceManageAndPointListByPage,
} from "../../axios/api";

// 布置相关
import "ol/ol.css";
import ImageLayer from "ol/layer/Image";
import Map from "ol/Map";
import Projection from "ol/proj/Projection";
import Static from "ol/source/ImageStatic";
import View from "ol/View";
import { getCenter } from "ol/extent";

// 图上图标相关
import OlFeature from "ol/Feature";
import OlGeomPoint from "ol/geom/Point";
import OlLayerVector from "ol/layer/Vector";
import OlSourceVector from "ol/source/Vector";
import OlStyleStyle from "ol/style/Style";
import OlStyleIcon from "ol/style/Icon";

import * as echarts from "echarts";

// 用来添加相关文字描述的
import Text from "ol/style/Text";
import Fill from "ol/style/Fill";
import Stroke from "ol/style/Stroke";
import Polygon from "ol/geom/Polygon";

// 控制
import { defaults as defaultControls } from "ol/control";
import { OfficeBuilding, Search } from "@element-plus/icons-vue";

const FILTER_TYPE_OPTIONS = [
  { value: "person", label: "LocationIndoor.personnel" },
  { value: "asset", label: "LocationIndoor.assets" },
  { value: "tbox", label: "LocationIndoor.vehicle" },
];
const FILTER_TIME_OPTIONS = [
  { value: 60, label: "LocationIndoor.minute1" },
  { value: 300, label: "LocationIndoor.minute5" },
  { value: 600, label: "LocationIndoor.minute10" },
  { value: 1200, label: "LocationIndoor.minute20" },
  { value: 1800, label: "LocationIndoor.minute30" },
  { value: 3600, label: "LocationIndoor.hour" },
];

function deviceTypeKey(devtype) {
  const t = Number(devtype);
  if (t === 4) return "tbox";
  if (t === 3) return "asset";
  return "person";
}

export default {
  components: { Fullscreen, OfficeBuilding, IndoorGlbViewer },
  name: "LocationIndoor",
  data() {
    return {
      scale: "",
      i8n: this.$store.state.i18n,
      checkList: [],
      checkList1: [],
      filterTypeOptions: FILTER_TYPE_OPTIONS,
      filterTimeOptions: FILTER_TIME_OPTIONS,
      contrForPrionum: this.$store.state.userInfo.prionum,
      intoProjectName: this.$store.state.intoProjectName,
      intoProjectid: this.$store.state.intoProjectid,
      tenantid_A: this.$store.state.userInfo.tenantid,
      tenantkey_A: this.$store.state.userInfo.tenantkey,
      userName: this.$store.state.userInfo.username,
      intoProjectType: this.$store.state.intoProjectType,
      radio1: 1,
      isactive: "",
      buildingId: "", //用户从首页点击跳转传过来的楼栋id
      homeGround: "", //用户从首页点击跳转传过来的楼层
      warningBuildingId: "", //用户从告警信息（人群聚集）点击跳转传过来的楼栋id
      warningGround: "", //用户从告警信息（人群聚集）点击跳转传过来的楼层
      warningPoints: null, // 告警点位（getWarningPointByWarningid），聚集可多人
      isactiveGround: false,
      buildings: "", //所有楼栋
      buildingKeyword: "",
      Search,
      building: "", //当前选中楼栋
      grounds: "", //所有楼层
      ground: "", //当前选中楼层
      groundid: "", //当前楼层编号
      arrangeFeatures: "", //已布置的设备
      imgUrl: "",
      map: null,
      mapName: "allmap",
      groundData: [],
      userList: [],
      assetList: [],
      tboxList: [],
      perDeveui: "",
      assetDeveui: "",
      tboxDeveui: "",
      searchLists: {},
      searchList: {
        deveui: "",
        projectid: this.$store.state.projectid,
        devtype: "",
      },
      sostype: false, //判断是否为SOS
      wsuri: "",

      //点击显示的信息
      devPer: false, //单击显示人的信息
      showBracelet: false, //是否显示手环健康数据
      devAsset: false, //单击显示资产的信息
      devTBox: false, //单击显示车辆的信息
      // 手环信息
      bracelet_eui: "", //设备号
      bracelet_soc: "", //电量
      bracelet_rate: "", //心率
      bracelet_tem: "", //体温
      bracelet_oxygen: "", //血氧
      bracelet_time: "", //时间
      age: "",
      depart: "",
      cardno: "",
      maplabel: "",
      sexstr: "",
      tel: "",
      worktype: "",
      username: "",
      imagePer: "",
      imageAsset: "",
      imageTBox: "",
      gpstime: "",
      objectValue:"",
      assetName: "",
      assetType: "",
      assetModel: "",
      assetBeaconid: "",
      assetDepart: "",
      assetUser: "",
      assetTime: "",
      tboxName: "",
      tboxType: "",
      tboxMaplabel: "",
      tboxTime: "",
      //当前楼层内的信息
      tableData: [
        {
          id: "-1",
          name: this.$t("LocationIndoor.Totalnumber"),
          num: "0",
        },
        {
          id: "-2",
          name: this.$t("LocationIndoor.Totalassets"),
          num: "0",
        },
        {
          id: "-3",
          name: this.$t("LocationIndoor.Totalvehicle"),
          num: "0",
        },
        {
          id: "-4",
          name: this.$t("LocationIndoor.Jobs1"),
          num: "0",
          children: [],
        },
        {
          id: "-5",
          name: this.$t("LocationIndoor.department"),
          num: "0",
          children: [],
        },
        {
          id: "-6",
          name: this.$t("LocationIndoor.assets1"),
          num: "0",
          children: [],
        },
      ],

      //输入框模糊查询
      userLoading: false,
      assetLoading: false,
      tboxLoading: false,
      userOptions: [],
      assetOptions: [],
      tboxOptions: [],
      visible: false, //信息详情弹框
      fullscreen: false,

      //3D地图相关
      groundListCopy: [], //用于3D地图的时候，设定新的对应关系
      newGround: "", //用于3D地图的时候新的对应关系里的新的楼层对应的
      glbExtent: null,
      glbSrc: "",
      glbFloorToken: 0,
      mapTypes: true, //用于判断选择2d还是3d显示
      changemap: true,
      map3d: null,
      map3dReady: false,
      fmapId: "",
      themeId: "",
      scrollFloorControl: null,
      map3dLoadToken: 0,
      layer: null,
      layerList: [],
      layer2: null,
      setNewMarker: true, //标注
      groundVals: "",
      fenceManageList: [],
      fenceVectorSource: null,
      fenceVectorLayer: null,
      fenceFeatures2d: [],
      fencePolygonMarkers: [],
      fenceNameMarkers3d: [],

      gl: "",
      timer: null,
      searchShow: true,
      buildShow: false,
      groundShow: false,
      settingShow: false,
      time: 0,
      mapInfo: [],
      btnShow: true,
      timeOut: null,

      showEcharts: false,
      show_echart: "<",
      loading: null,
      // 地图左上角
      borderkey: 1,
      isAllData: false,
      allPerson: 0,
      allCar: 0,
      allAsste: 0,
      dataTimer: null,
      roleData: {
        data: [],
        // unit: this.$t("LocationIndoor.person"),
        unit: "",
        showValue: true,
      },
      departmentData: {
        data: [],
        unit: this.$t("LocationIndoor.person"),
        showValue: true,
      },
      activeName: "role",
      sosDatas: {
        radius: "62%",
        activeRadius: "68%",
        lineWidth: 10,
        data: [],
        digitalFlopStyle: {
          fontSize: 14,
          fill: "#5ec8ff",
        },
        showOriginValue: true,
        activeTimeGap: 2000, //切换间隔
      },
      isRoleData: false,
      isDepartmentData: false,
      isSosData: false,

      showAllGround: false,
      battery: "", //工卡电量
      featureMap: "",
      sourceMap: "",
      layerMap: "",
      moveTimers: {
        person: {},
        asset: {},
        tbox: {},
      },
    };
  },
  methods: {
    // 点击信息弹框中的人名,跳转查询
    goStaff(username) {
      this.$router.push({
        path: "/staff/staffmanagement",
        query: {
          username: username,
        },
      });
    },
    // 跳转定位管理-历史轨迹页：只带已选人员/资产/车辆的名称，查不到名称时才带设备号
    goHis() {
      const query = {};
      if (this.perDeveui) {
        const item =
          (this.userOptions || []).find(
            (i) => i.maplabel === this.perDeveui
          ) ||
          (this.userList || []).find((i) => i.maplabel === this.perDeveui);
        if (item && item.username) {
          query.username = item.username;
        } else {
          query.perDeveui = this.perDeveui;
        }
      } else if (this.assetDeveui) {
        const item =
          (this.assetOptions || []).find(
            (i) => i.beaconid === this.assetDeveui
          ) ||
          (this.assetList || []).find((i) => i.beaconid === this.assetDeveui);
        if (item && item.name) {
          query.username = item.name;
        } else {
          query.assetDeveui = this.assetDeveui;
        }
      } else if (this.tboxDeveui) {
        const item =
          (this.tboxOptions || []).find(
            (i) => i.maplabel === this.tboxDeveui
          ) ||
          (this.tboxList || []).find((i) => i.maplabel === this.tboxDeveui);
        if (item && item.sn) {
          query.sn = item.sn;
        } else {
          query.tboxDeveui = this.tboxDeveui;
        }
      }
      this.$router.push({
        path: "/location/historytrajectory",
        query,
      });
    },
    // 点击信息弹框中的卡号,跳转查询
    goDevs(deveui) {
      this.$router.push({
        path: "/device/terminal",
        query: {
          deveui: deveui,
        },
      });
    },
    goBeacons(deveui) {
      this.$router.push({
        path: "/device/beacon",
        query: {
          beaconid: deveui,
        },
      });
    },
    // 计算年龄
    ages(str) {
      if (str == "" || str == null) {
        return 0;
      }
      var r = str.match(/^(\d{1,4})(-|\/)(\d{1,2})\2(\d{1,2})$/);
      if (r == null) return 0;
      var d = new Date(r[1], r[3] - 1, r[4]);
      if (
        d.getFullYear() == r[1] &&
        d.getMonth() + 1 == r[3] &&
        d.getDate() == r[4]
      ) {
        var Y = new Date().getFullYear();
        return Y - r[1];
      }
      return 0;
    },
    // 获取相关数据
    getData() {
      let that = this;
      if (this.dataTimer) {
        clearInterval(this.dataTimer);
        this.dataTimer = null;
      }
      that.isDepartmentData = false;
      that.isRoleData = false;
      that.isSosData = false;
      that.isAllData = false;
      that.getWarnNumLists();
      that.dataTimer = setInterval(() => {
        that.getWarnNumLists();
      }, 10000);
    },
    getCountNums() {
      var that = this;
      let time = Math.floor(new Date().getTime() / 1000);
      let data = {
        projectid: this.$store.state.projectid,
        buildid: this.building,
        groundid: this.groundid,
        gpstype: 1,
        devtype: 0,
        time: time,
      };
      getCountNum(data, this.tenantkey_A, this.tenantid_A, this.userName).then(
        (res) => {
          if (res.code == 1001) {
            that.allPerson = res.data.devnum;
            that.allCar = res.data.tboxnum;
            that.allAsste = res.data.assetnum;
            if (that.allPerson || that.allCar || that.allAsste) {
              that.isAllData = true;
            }
            that.borderkey++;
            if (res.data.list) {
              let groundInfoList = res.data.list;
              that.roleData = {
                data: [],
                showValue: true,
                unit: "",
              };
              that.departmentData = {
                data: [],
                showValue: true,
                unit: "",
              };
              if (groundInfoList.length > 0) {
                for (let i = 0; i < groundInfoList.length; i++) {
                  switch (groundInfoList[i].type) {
                    case 1:
                      that.roleData.data.push({
                        name: groundInfoList[i].name,
                        value: groundInfoList[i].num,
                      });
                      break;
                    case 2:
                      that.departmentData.data.push({
                        name: groundInfoList[i].name,
                        value: groundInfoList[i].num,
                      });
                      break;
                    default:
                      break;
                  }
                }
                that.roleData = { ...that.roleData };
                that.departmentData = { ...that.departmentData };
                if (that.departmentData.data.length > 0) {
                  that.isDepartmentData = true;
                }
                if (that.roleData.data.length > 0) {
                  that.isRoleData = true;
                }
              }
            }
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        }
      );
    },
    getWarnNumLists() {
      let that = this;
      let data = {
        superid: this.$store.state.userInfo.superid,
        projectid: this.$store.state.projectid,
        buildid: this.building,
        groundid: this.groundid,
        status: 1,
      };
      that.sosDatas.data = [];
      that.sosDatas = { ...that.sosDatas };
      getWarnNumList(
        data,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        that.getCountNums();
        if (res.code == 1001) {
          if (res.data.length > 0) {
            res.data.forEach((item) => {
              that.sosDatas.data.push({
                name:
                  that.$store.state.i18n == "zh" ? item.typestr : item.entype,
                value: item.warn_status1_num,
              });
            });
            that.sosDatas = { ...that.sosDatas };
            that.isSosData = true;
          }
        } else {
          that.$message({
            message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
            type: "error",
          });
        }
      });
    },
    // 是否显示echarts图
    showEchart() {
      if (this.tableData[0].num > 0 || this.tableData[1].num > 0) {
        if (this.showEcharts) {
          this.show_echart = "<";
        } else {
          this.show_echart = ">";
        }
        this.showEcharts = !this.showEcharts;
        if (this.showEcharts) {
          this.$nextTick(() => {
            const ids = this.mapTypes
              ? ["echarts", "echarts1", "echarts2", "echarts3"]
              : ["echarts_3D", "echarts1_3D", "echarts2_3D", "echarts3_3D"];
            ids.forEach((id) => {
              const el = document.getElementById(id);
              const chart = el && echarts.getInstanceByDom(el);
              if (chart) chart.resize();
            });
          });
        }
      }
    },
    // 3D楼栋获取地图的编号
    getMapid(id) {
      var that = this;
      getMapidByBuildid(
        { buildid: id },
        that.tenantkey_A,
        that.tenantid_A,
        that.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.fmapId = res.data[0];
        }
      });
    },
    echartsInit(list) {
      if (this.mapTypes) {
        var chartDom = document.getElementById("echarts");
        var myChart = echarts.init(chartDom);
        var chartDom1 = document.getElementById("echarts1");
        var myChart1 = echarts.init(chartDom1);
        var chartDom2 = document.getElementById("echarts2");
        var myChart2 = echarts.init(chartDom2);
        var chartDom3 = document.getElementById("echarts3");
        var myChart3 = echarts.init(chartDom3);
      } else {
        var chartDom = document.getElementById("echarts_3D");
        var myChart = echarts.init(chartDom);
        var chartDom1 = document.getElementById("echarts1_3D");
        var myChart1 = echarts.init(chartDom1);
        var chartDom2 = document.getElementById("echarts2_3D");
        var myChart2 = echarts.init(chartDom2);
        var chartDom3 = document.getElementById("echarts3_3D");
        var myChart3 = echarts.init(chartDom3);
      }

      var option, option1, option2, option3;
      let obj = {
        arr1: [],
        arr2: [],
        arr3: [],
        arr4: [],
      };
      list.forEach((item) => {
        if (item.type) {
          let arr = `arr${item.type}`;
          obj[arr].push({ name: item.name, value: item.num });
        }
      });
      const palette = [
        "#409eff",
        "#36cfc9",
        "#73d13d",
        "#ffc53d",
        "#ff7a45",
        "#9254de",
        "#f759ab",
        "#597ef7",
      ];
      const buildPie = (title, data) => ({
        color: palette,
        title: {
          text: title,
          left: "center",
          top: 6,
          textStyle: { fontSize: 13, fontWeight: 600, color: "#1f2937" },
        },
        tooltip: { trigger: "item", confine: true, formatter: "{b}：{c}（{d}%）" },
        graphic: data.length
          ? []
          : [
              {
                type: "text",
                left: "center",
                top: "middle",
                style: {
                  text: this.$t("LocationIndoor.noDataShort"),
                  fill: "#9ca3af",
                  fontSize: 12,
                },
              },
            ],
        series: [
          {
            name: title,
            type: "pie",
            radius: ["26%", "44%"],
            center: ["50%", "56%"],
            showEmptyCircle: false,
            avoidLabelOverlap: true,
            itemStyle: { borderColor: "#fff", borderWidth: 2, borderRadius: 4 },
            label: {
              fontSize: 11,
              color: "#4b5563",
              width: 72,
              overflow: "truncate",
            },
            labelLine: { length: 6, length2: 6 },
            data,
            emphasis: {
              scale: true,
              scaleSize: 4,
              label: { fontWeight: 600 },
            },
          },
        ],
      });
      option = buildPie(this.$t("LocationIndoor.Jobsdistribution"), obj.arr1);
      option1 = buildPie(this.$t("LocationIndoor.Sectordistribution"), obj.arr2);
      option2 = buildPie(this.$t("LocationIndoor.Assetdistribution"), obj.arr3);
      option3 = buildPie(this.$t("LocationIndoor.Vehicledistribution"), obj.arr4);
      option && myChart.setOption(option);
      option1 && myChart1.setOption(option1);

      option2 && myChart2.setOption(option2);

      option3 && myChart3.setOption(option3);
    },
    changeSetting() {
      const added = this.checkList.find((k) => !this.checkList1.includes(k));
      if (added !== undefined) {
        const addedIsTime = typeof added === "number";
        this.checkList = this.checkList.filter(
          (k) => k === added || (typeof k === "number") !== addedIsTime
        );
      }
      this.checkList1 = [...this.checkList];
      const seconds = this.checkList.find((k) => typeof k === "number") || 0;
      if (seconds !== this.time) {
        this.time = seconds;
        this.reloadFilteredDevices();
      } else {
        this.applyFilter();
      }
      this.restartFilterTimer();
    },
    resetTimeFilter() {
      clearInterval(this.timeOut);
      this.timeOut = null;
      this.time = 0;
      this.checkList = this.checkList.filter((k) => typeof k !== "number");
      this.checkList1 = [...this.checkList];
    },
    restartFilterTimer() {
      clearInterval(this.timeOut);
      this.timeOut = null;
      if (this.time > 0) {
        this.timeOut = setInterval(() => {
          this.delTimeOut();
        }, 10000);
      }
    },
    isExpired(gpstime) {
      if (!(this.time > 0)) return false;
      return Number(gpstime) < Math.floor(Date.now() / 1000) - this.time;
    },
    isDeviceVisible(devtype, gpstime) {
      const type = this.checkList.find((k) => typeof k === "string");
      if (type && deviceTypeKey(devtype) !== type) return false;
      return !this.isExpired(gpstime);
    },
    // 时间筛选变化后按新时间段重新拉取当前楼层设备
    reloadFilteredDevices() {
      const is3d = !this.mapTypes;
      const data = {
        projectid: this.$store.state.projectid,
        buildid: this.building,
        groundid: is3d && this.showAllGround ? "" : this.groundid,
        gpstype: 1,
        devtype: 0,
        time: this.time,
      };
      getLastDevGps(data, this.tenantkey_A, this.tenantid_A, this.userName).then(
        (res) => {
          if (res.code !== 1001) return;
          const list = res.data || [];
          if (is3d) {
            (this.layerList || []).forEach((item) => item.remove());
            this.layerList = [];
            list.forEach((info) => {
              const found = this.groundListCopy.find(
                (g) => g.ground == info.ground
              );
              if (found) info.newground = found.newground;
              const type = deviceTypeKey(info.devtype);
              if (type === "tbox") this.addTBox(this.groundVals, info);
              else if (type === "asset") this.addAsset(this.groundVals, info);
              else this.addMarker(this.groundVals, info);
            });
          } else {
            this.mapInfo = list;
            if (!this.sourceMap) return;
            Object.keys(this.sourceMap).forEach((type) => {
              this.sourceMap[type].clear();
              this.featureMap[type] = {};
            });
            list.forEach((info) => {
              this.addOrUpdateFeature(deviceTypeKey(info.devtype), info);
            });
          }
          this.applyFilter();
        }
      );
    },
    // 按类型 / 最近上报时间控制设备图标显隐
    applyFilter() {
      if (this.mapTypes) {
        if (!this.layerMap) return;
        const type = this.checkList.find((k) => typeof k === "string");
        Object.keys(this.layerMap).forEach((key) => {
          this.layerMap[key].setVisible(!type || type === key);
        });
        if (this.time > 0) {
          Object.keys(this.featureMap).forEach((key) => {
            const features = this.featureMap[key];
            Object.keys(features).forEach((id) => {
              const f = features[id];
              if (this.isExpired(f.get("gpstime"))) {
                this.sourceMap[key].removeFeature(f);
                delete features[id];
              }
            });
          });
        }
      } else {
        (this.layerList || []).forEach((item) => {
          const attr = item.selfAttr || {};
          item.visible = this.isDeviceVisible(attr.devtype, attr.gpstime);
        });
      }
    },
    // 动画
    beforeEnter(el) {
      el.style.opacity = 0;
    },
    enter(el, done) {
      Velocity(el, { opacity: 1 }, { duration: 300, complete: done });
      this.showEcharts = false;
      this.show_echart = "<";
    },
    leave: function (el, done) {
      Velocity(el, { opacity: 0 }, { duration: 300, complete: done });
    },
    showSearch() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      this.searchShow = !this.searchShow;
      this.buildShow = false;
      this.groundShow = false;
      this.settingShow = false;
    },
    showBuild() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      this.buildingKeyword = "";
      this.groundShow = false;
      this.settingShow = false;
    },
    pickBuilding(id) {
      this.buildShow = false;
      if (id == this.isactive) return;
      this.isactive = id;
      this.getGrounds(id);
    },
    showGround() {
      var that = this;
      if (this.mapTypes) {
        echarts.init(document.getElementById("echarts")).dispose();
        echarts.init(document.getElementById("echarts1")).dispose();
        echarts.init(document.getElementById("echarts2")).dispose();
        echarts.init(document.getElementById("echarts3")).dispose();
      } else {
        echarts.init(document.getElementById("echarts_3D")).dispose();
        echarts.init(document.getElementById("echarts1_3D")).dispose();
        echarts.init(document.getElementById("echarts2_3D")).dispose();
        echarts.init(document.getElementById("echarts3_3D")).dispose();
      }
      that.getGroundDevNums(that.groundid);
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      if (!this.groundShow) {
        that.timer = setInterval(() => {
          that.getGroundDevNums(that.groundid);
        }, 5000);
      }
      this.groundShow = !this.groundShow;
      this.buildShow = false;
      this.searchShow = false;
      this.settingShow = false;
    },
    showSetting() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      this.settingShow = !this.settingShow;
      this.groundShow = false;
      this.buildShow = false;
      this.searchShow = false;
    },
    // 选择哪一层时，表格里标识选中的楼层数据
    selectGrounds({ row }) {
      var that = this;
      if (!this.mapTypes) {
        const level = this.getMap3dLevelSafe();
        if (level != null) {
          const focusGroupID = that.groundListCopy.find(function (item) {
            return item.newground == level;
          });
          if (focusGroupID && focusGroupID.groundid == row.id) {
            return "cell-blue";
          }
        } else if (that.groundid && row.id == that.groundid) {
          return "cell-blue";
        }
        return;
      }

      let ground;
      if (!row.ground) {
        return;
      }
      if (row.ground.slice(0, 1) == "B") {
        ground = -row.ground.slice(1);
      } else {
        ground = row.ground.slice(1);
      }

      if (that.isactiveGround == ground) {
        return "cell-blue";
      }
    },
    //输入框模糊查询
    remoteUserMethod(query) {
      if (query !== "") {
        this.userLoading = true;
        setTimeout(() => {
          this.userLoading = false;
          this.userOptions = this.userList.filter((item) => {
            if (item.value.toLowerCase().indexOf(query.toLowerCase()) > -1) {
              return item.value.toLowerCase().indexOf(query.toLowerCase()) > -1;
            } else if (
              item.username.toLowerCase().indexOf(query.toLowerCase()) > -1
            ) {
              return (
                item.username.toLowerCase().indexOf(query.toLowerCase()) > -1
              );
            }
          });
        }, 200);
      } else {
        this.userOptions = [];
      }
    },
    remoteAssetMethod(query) {
      if (query !== "") {
        this.assetLoading = true;
        setTimeout(() => {
          this.assetLoading = false;
          this.assetOptions = this.assetList.filter((item) => {
            if (item.value.toLowerCase().indexOf(query.toLowerCase()) > -1) {
              return item.value.toLowerCase().indexOf(query.toLowerCase()) > -1;
            } else if (
              item.name.toLowerCase().indexOf(query.toLowerCase()) > -1
            ) {
              return item.name.toLowerCase().indexOf(query.toLowerCase()) > -1;
            }
          });
        }, 200);
      } else {
        this.assetOptions = [];
      }
    },
    remoteTBoxMethod(query) {
      if (query !== "") {
        this.tboxLoading = true;
        setTimeout(() => {
          this.tboxLoading = false;
          this.tboxOptions = this.tboxList.filter((item) => {
            if (item.value.toLowerCase().indexOf(query.toLowerCase()) > -1) {
              return item.value.toLowerCase().indexOf(query.toLowerCase()) > -1;
            } else if (
              item.sn.toLowerCase().indexOf(query.toLowerCase()) > -1
            ) {
              return item.sn.toLowerCase().indexOf(query.toLowerCase()) > -1;
            }
          });
        }, 200);
      } else {
        this.tboxOptions = [];
      }
    },
    //查询
    searchInfo(val, assetVal, tboxVal, vals) {
      this.isAllData = false;
      this.isDepartmentData = false;
      this.isSosData = false;
      var that = this;
      if (val) {
        this.searchLists.perDeveui = val;
        this.searchLists.assetDeveui = "";
        this.searchLists.tboxDeveui = "";
      } else if (assetVal) {
        this.searchLists.perDeveui = "";
        this.searchLists.assetDeveui = assetVal;
        this.searchLists.tboxDeveui = "";
      } else if (tboxVal) {
        this.searchLists.perDeveui = "";
        this.searchLists.assetDeveui = "";
        this.searchLists.tboxDeveui = tboxVal;
      } else {
        this.searchLists.perDeveui = this.perDeveui;
        this.searchLists.assetDeveui = this.assetDeveui;
        this.searchLists.tboxDeveui = this.tboxDeveui;
      }
      if (
        (this.searchLists.perDeveui && this.searchLists.assetDeveui) ||
        (this.searchLists.perDeveui && this.searchLists.tboxDeveui) ||
        (this.searchLists.assetDeveui && this.searchLists.tboxDeveui)
      ) {
        this.$message({
          message: this.$t("LocationIndoor.tet1"),
          type: "warning",
        });
        return;
      }
      if (this.intoProjectType == 1) {
        this.searchList.devtype = 1;
      } else if (this.intoProjectType == 2) {
        this.searchList.devtype = 2;
      }
      if (this.searchLists.perDeveui) {
        this.searchList.deveui = this.searchLists.perDeveui;
      } else if (this.searchLists.assetDeveui) {
        this.searchList.deveui = this.searchLists.assetDeveui;
        this.searchList.devtype = 3;
      } else if (this.searchLists.tboxDeveui) {
        this.searchList.deveui = this.searchLists.tboxDeveui;
        this.searchList.devtype = 4;
      } else if (
        this.searchLists.perDeveui == "" &&
        this.searchLists.assetDeveui == "" &&
        this.searchLists.tboxDeveui == "" &&
        vals == ""
      ) {
        this.$message({
          message: this.$t("LocationIndoor.tet2"),
          type: "warning",
        });
        return;
      }

      //判断是否从告警管理页面跳转过来的：楼栋/楼层用告警信息，坐标用接口点位
      if (that.$route.query.warning == "true") {
        let sosData = that.$store.state.sosData || {};
        let isactive1 = sosData.buildid;
        let isactiveGround1 = sosData.groundid;
        const points = Array.isArray(sosData.points) ? sosData.points : [];
        const isMulti = Number(sosData.type) === 2 || points.length > 1;

        if (val) {
          const eui = (points[0] && points[0].deveui) || sosData.deveui;
          that.remoteUserMethod(eui);
          setTimeout(() => {
            that.perDeveui = eui;
            that.assetDeveui = "";
            that.tboxDeveui = "";
          }, 201);
        }
        if (assetVal) {
          const eui = (points[0] && points[0].deveui) || sosData.deveui;
          that.remoteAssetMethod(eui);
          setTimeout(() => {
            that.perDeveui = "";
            that.assetDeveui = eui;
            that.tboxDeveui = "";
          }, 201);
        }
        if (tboxVal) {
          const eui = (points[0] && points[0].deveui) || sosData.deveui;
          that.remoteTBoxMethod(eui);
          setTimeout(() => {
            that.perDeveui = "";
            that.assetDeveui = "";
            that.tboxDeveui = eui;
          }, 201);
        }
        if (vals || isMulti) {
          that.searchLists.perDeveui = "";
          that.searchLists.assetDeveui = "";
          that.searchLists.tboxDeveui = "";
          that.perDeveui = "";
          that.assetDeveui = "";
          that.tboxDeveui = "";
        }
        that.closeOldWebsocket();

        // 点位来自 getWarningPointByWarningid；楼栋楼层仍用告警信息
        that.warningPoints = isMulti
          ? points.map((p) => ({
              ...p,
              projectid: sosData.projectid,
              ground: sosData.ground,
              groundid: sosData.groundid,
              buildid: sosData.buildid,
              devtype: p.devtype || sosData.devtype || 1,
            }))
          : null;

        const first = points[0] || {};
        let mapInfo = isMulti
          ? null
          : {
              ...sosData,
              ...first,
              deveui: first.deveui || sosData.deveui,
              username: first.username || sosData.username,
              projectid: sosData.projectid,
              ground: sosData.ground,
              groundid: sosData.groundid,
              buildid: sosData.buildid,
              devtype: sosData.devtype || first.devtype || 1,
              x: first.x,
              y: first.y,
              gpstime: first.gpstime,
            };

        var found = that.buildings.find(function (item) {
          return item.id == sosData.buildid;
        });
        if (!found) {
          that.$message({
            message: that.$t("tet.tet8"),
            type: "warning",
          });
          return;
        }
        // 2D
        if ((found.buildtypestr == "2D" || Number(found.buildtype) === 3)) {
          that.mapTypes = true;
          let data = {
            projectid: that.intoProjectid,
            buildid: isactive1,
            groundid: isactiveGround1,
          };
          let data1 = {
            buildid: isactive1,
          };
          //获取查询的人所在楼栋的所有楼层
          getGroundList(
            data1,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            that.grounds = res.data.reverse();
          });
          //获取查询的人所在楼层的详细信息
          getBuildGroundList(
            data,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then(async (res) => {
            const base = host.host && host.host.endsWith('/') ? host.host : (host.host + '/');
            that.imgUrl = base + "indoormap/" + res.data.list[0].filetype;

            that.isactiveGround = res.data.list[0].ground;
            if (that.map) {
              that.map.setTarget("sss");
            }
            that.destroyMap3d();
            that.loadingFun();
            if (!(await that.loadIndoorFloor(res.data.list[0], mapInfo))) return;
          });
        } else if (found.buildtypestr == "3D") {
          // 3D
          that.showAllGround = found.flag;
          that.mapTypes = false;
          // 3D地图下，获取该楼栋下所有的楼层，设定新的楼层数与楼层的id的对应关系
          let data = {
            buildid: sosData.buildid,
          };
          getGround(
            data,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              // 只保留告警楼栋的楼层映射，避免混入默认加载的第一栋楼
              that.groundListCopy = [];
              for (let i = 0; i < res.data.length; i++) {
                let groundinfo = {
                  groundid: res.data[i].id,
                  ground: res.data[i].ground,
                  newground: i + 1,
                };
                that.groundListCopy.push(groundinfo);
              }
              that.scale = res.data[0].scale;
              // groundid 匹配不上时退回第一个楼层，避免 focusGroup.newground 抛错中断
              let focusGroup =
                that.groundListCopy.find(function (item) {
                  return item.groundid == sosData.groundid;
                }) || that.groundListCopy[0] || {};
              if (isactiveGround1 != null) {
                that.groundid = isactiveGround1;
              }
              that.fmapId = res.data[0].filename;
              that.themeId = res.data[0].filetype;
              if (that.map) {
                that.map.setTarget("sss");
              }
              that.map3dLoadToken += 1;
              that.destroyMap3d();
              that.loadingFun();
              that.onmap(
                sosData.projectid || that.$store.state.intoProjectid,
                focusGroup.newground || 1,
                mapInfo,
                res.data[0].appname,
                res.data[0].mapkey,
                that.groundListCopy,
                that.map3dLoadToken
              );
            } else {
              that.$message({
                message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                type: "error",
              });
            }
          });
        }
        that.isactive = sosData.buildid;
        that.building = sosData.buildid;
        that.groundid = sosData.groundid;
      } else {
        getDevGpsOne(
          that.searchList,
          that.tenantkey_A,
          that.tenantid_A,
          that.userName
        ).then((res) => {
          if (res.code == 1001) {
            if (val) {
              that.remoteUserMethod(res.data.deveui);
              setTimeout(() => {
                that.perDeveui = res.data.deveui;
              }, 201);
            }
            if (assetVal) {
              that.remoteAssetMethod(res.data.deveui);
              setTimeout(() => {
                that.assetDeveui = res.data.deveui;
              }, 201);
            }
            if (tboxVal) {
              that.remoteTBoxMethod(res.data.deveui);
              setTimeout(() => {
                that.tboxDeveui = res.data.deveui;
              }, 201);
            }
            if (
              res.data.gpstime == null ||
              res.data.gpstime == "" ||
              res.data.gpstime == 0
            ) {
              that.$message({
                message: that.$t("LocationIndoor.tet3"),
                type: "warning",
              });
              this.btnShow = false;
            } else {
              if (res.data.postype == 1) {
                let isactive1 = res.data.buildid;
                let isactiveGround1 = res.data.ground;

                that.closeOldWebsocket();
                let mapInfo = res.data;
                var found = that.buildings.find(function (item) {
                  return item.id == res.data.buildid;
                });
                if ((found.buildtypestr == "2D" || Number(found.buildtype) === 3)) {
                  that.mapTypes = true;
                  let data = {
                    projectid: that.intoProjectid,
                    buildid: isactive1,
                    ground: isactiveGround1,
                  };
                  let data1 = {
                    buildid: isactive1,
                  };
                  //获取查询的人所在楼栋的所有楼层
                  getGroundList(
                    data1,
                    that.tenantkey_A,
                    that.tenantid_A,
                    that.userName
                  ).then((res) => {
                    that.grounds = res.data.reverse();
                  });
                  //获取查询的人所在楼层的详细信息
                  getBuildGroundList(
                    data,
                    that.tenantkey_A,
                    that.tenantid_A,
                    that.userName
                  ).then(async (res) => {
                    const base = host.host && host.host.endsWith('/') ? host.host : (host.host + '/');
                    that.imgUrl =
                      base + "indoormap/" + res.data.list[0].filetype;
                    if (that.map) {
                      that.map.setTarget("sss");
                    }
                    that.destroyMap3d();
                    that.loadingFun();
                    if (!(await that.loadIndoorFloor(res.data.list[0], mapInfo))) return;
                    that.wsuri = host.ws + "map/" + that.searchList.deveui;
                    that.initWebsocketOne();
                  });
                } else if (found.buildtypestr == "3D") {
                  that.showAllGround = found.flag;
                  that.mapTypes = false;
                  // 3D地图下，获取该楼栋下所有的楼层，设定新的楼层数与楼层的id的对应关系
                  let data = {
                    buildid: isactive1,
                  };
                  getGround(
                    data,
                    that.tenantkey_A,
                    that.tenantid_A,
                    that.userName
                  ).then((res) => {
                    if (res.code == 1001) {
                      for (let i = 0; i < res.data.length; i++) {
                        let groundinfo = {
                          groundid: res.data[i].id,
                          ground: res.data[i].ground,
                          newground: i + 1,
                        };
                        that.groundListCopy.push(groundinfo);
                      }
                      let focusGroup = that.groundListCopy.find(function (
                        item
                      ) {
                        return item.ground == isactiveGround1;
                      });
                      that.fmapId = res.data[0].filename;
                      that.themeId = res.data[0].filetype;
                      that.scale = res.data[0].scale;
                      if (that.map) {
                        that.map.setTarget("sss");
                      }
                      that.map3dLoadToken += 1;
                      that.destroyMap3d();
                      that.loadingFun();
                      that.onmap(
                        "",
                        focusGroup.newground,
                        mapInfo,
                        res.data[0].appname,
                        res.data[0].mapkey,
                        that.groundListCopy,
                        that.map3dLoadToken
                      );
                      that.wsuri = host.ws + "map/" + that.searchList.deveui;
                      that.initWebsocketOne();
                    }
                  });
                }
                that.isactive = res.data.buildid;
                that.building = res.data.buildid;
                that.isactiveGround = res.data.ground;
                that.groundid = res.data.groundid;
              } else if (res.data.postype == 2) {
                that.$confirm(
                  this.$t("LocationIndoor.tet4"),
                  this.$t("Building.tips"),
                  {
                    customClass: "device-message-box",
                    confirmButtonClass: "device-message-confirm",
                    cancelButtonClass: "device-message-cancel",
                    roundButton: false,
                    confirmButtonText: this.$t("terminal.confirm"),
                    cancelButtonText: this.$t("terminal.cancel"),
                    type: "warning",
                    callback: (action) => {
                      if (action === "confirm") {
                        if (that.perDeveui) {
                          that.$router.push({
                            path: "/location/outdoor/locationoutdoor",
                            query: { deveui: res.data.deveui },
                          });
                        } else if (that.tboxDeveui) {
                          that.$router.push({
                            path: "/location/outdoor/locationoutdoor",
                            query: { tboxDeveui: res.data.deveui },
                          });
                        }
                      }
                    },
                  }
                );
              }
            }
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        });
      }
    },

    // 2D
    addIconMarker(map, info) {
      var startMarker = new OlFeature({
        x: info.x,
        y: info.y,
        deveui: info.deveui,
        username: info.username,
        projectid: info.projectid,
        gpstime: info.gpstime,
        devtype: info.devtype,
        battery: info.battery ? info.battery : "",
        type: info.type ? info.type : "",
        geometry: new OlGeomPoint([info.x, info.y]),
      });
      var source = new OlSourceVector({
        features: [startMarker],
      });
      var style;
      if (this.sostype) {
        style = new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 1],
            src: "../../../static/usersos.png",
            scale: 1,
          }),
          //设置图片下面显示的字体样式和内容
          text: new Text({
            text: info.username,
            font: "14px font-size",
            fill: new Fill({
              color: "blue",
            }),
            offsetY: 10, //文字偏移量
          }),
        });
      } else if (info.status == 3) {
        style = new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 1],
            src: "../../../static/user1down.png",
            scale: 1,
          }),
          //设置图片下面显示的字体样式和内容
          text: new Text({
            text: info.username,
            font: "14px font-size",
            fill: new Fill({
              color: "blue",
            }),
            offsetY: 10, //文字偏移量
          }),
        });
      } else {
        style = new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 1],
            // 角色图标统一走本地资源，规则与 3D 一致
            src: this.colourIcon(info.colour),
            scale: 1,
          }),
          //设置图片下面显示的字体样式和内容
          text: new Text({
            text: info.username,
            font: "14px font-size",
            fill: new Fill({
              color: "blue",
            }),
            offsetY: 10, //文字偏移量
          }),
        });
      }
      var vectorLayer = new OlLayerVector({
        source: source,
        style: style,
      });
      map.addLayer(vectorLayer);
      this.sostype = false;
    },

    // 3D
    addMarker(groupID, mapinfo) {
      var that = this;
      var that = this;
      var coord = {
        x: mapinfo.x,
        y: mapinfo.y,
      };
      var info = {
        x: mapinfo.x,
        y: mapinfo.y,
        deveui: mapinfo.deveui,
        username: mapinfo.username,
        projectid: mapinfo.projectid,
        gpstime: mapinfo.gpstime,
        devtype: mapinfo.devtype,
        type: mapinfo.type ? mapinfo.type : "",
        level: mapinfo.newground,
      };
      let imgsrc;
      if (this.sostype) {
        imgsrc = "../../../static/usersos.png";
      } else if (mapinfo.status == 3) {
        imgsrc = "../../../static/user1down.png";
      } else {
        switch (mapinfo.colour) {
          case 1:
            imgsrc = "../../../static/1.png";
            break;
          case 2:
            imgsrc = "../../../static/2.png";
            break;
          case 3:
            imgsrc = "../../../static/3.png";
            break;
          case 4:
            imgsrc = "../../../static/4.png";
            break;
          case 5:
            imgsrc = "../../../static/5.png";
            break;
          case 6:
            imgsrc = "../../../static/6.png";
            break;
          case 7:
            imgsrc = "../../../static/7.png";
            break;
          case 8:
            imgsrc = "../../../static/8.png";
            break;
          case 9:
            imgsrc = "../../../static/9.png";
            break;
          case 10:
            imgsrc = "../../../static/10.png";
            break;
          case 11:
          case 12:
          case 13:
            imgsrc = "../../../static/alarm.png";
            break;
          default:
            imgsrc = "../../../static/user1.png";
            break;
        }
      }

      that.layer = keepFengmapRaw(new fengmap.FMCompositeMarker({
        layout: {
          style: "timage-btext",
          align: "center",
        },
        text: {
          padding: [0, 0, 0, 0],
          plateStrokeWidth: 1,
          content: {
            textAlign: fengmap.FMTextAlign.Center,
            lineSpacing: 2,
            fontSize: 14,
            fontFamily: "Microsoft YaHei",
            fillColor: "rgba(0, 0, 238)",
            text: mapinfo.username,
          },
        },
        x: coord.x,
        y: coord.y,
        image: {
          url: imgsrc,
          size: [100, 100],
        },
        // height: 1.7 / that.scale,
        collision: false,
        anchor: {
          baseon: "image",
          anchor: fengmap.FMMarkerAnchor.CENTER,
        },
      }));

      that.layer.selfAttr = info;

      // 3D 地图未就绪时无法上屏
      if (!that.map3d || !that.map3dReady) {
        return;
      }
      // 显示全部楼层时用定位点所属楼层，取不到则退回当前楼层，避免 group 为空导致上屏失败
      var targetFloor =
        that.showAllGround && mapinfo.newground != null
          ? mapinfo.newground
          : that.map3d.getLevel();
      var group = that.map3d.getFloor(targetFloor);
      if (!group) {
        return;
      }
      that.layer.addTo(group);
      that.layerList.push(that.layer);
      this.sostype = false;
    },
    // 2D
    addIconAsset(map, info) {
      var that = this;
      var startMarker = new OlFeature({
        x: info.x,
        y: info.y,
        username: info.username,
        projectid: info.projectid,
        gpstime: info.gpstime,
        deveui: info.deveui,
        devtype: info.devtype,
        battery: info.battery ? info.battery : "",
        type: info.type ? info.type : "",
        geometry: new OlGeomPoint([info.x, info.y]),
      });
      var source = new OlSourceVector({
        features: [startMarker],
      });
      var style = new OlStyleStyle({
        image: new OlStyleIcon({
          anchor: [0.5, 1],
          src: "../../../static/beacon1.png",
          scale: 1,
        }),
        //设置图片下面显示的字体样式和内容
        text: new Text({
          text: info.username,
          font: "14px font-size",
          fill: new Fill({
            color: "blue",
          }),
          offsetY: 10, //文字偏移量
        }),
      });
      var vectorLayer = new OlLayerVector({
        source: source,
        style: style,
      });
      map.addLayer(vectorLayer);
    },

    // 2D
    addIconTBox(map, info) {
      var that = this;
      var startMarker = new OlFeature({
        x: info.x,
        y: info.y,
        username: info.username,
        projectid: info.projectid,
        gpstime: info.gpstime,
        deveui: info.deveui,
        devtype: info.devtype,
        battery: info.battery ? info.battery : "",
        type: info.type ? info.type : "",
        geometry: new OlGeomPoint([info.x, info.y]),
      });
      var source = new OlSourceVector({
        features: [startMarker],
      });
      var style;

      if (this.sostype) {
        style = new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 1],
            src: "../../../static/tboxsos.png",
            scale: 1,
          }),
          //设置图片下面显示的字体样式和内容
          text: new Text({
            text: info.username,
            font: "14px font-size",
            fill: new Fill({
              color: "blue",
            }),
            offsetY: 10, //文字偏移量
          }),
        });
      } else if (info.status == 3) {
        style = new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 1],
            src: "../../../static/tboxdown.png",
            scale: 1,
          }),
          //设置图片下面显示的字体样式和内容
          text: new Text({
            text: info.username,
            font: "14px font-size",
            fill: new Fill({
              color: "blue",
            }),
            offsetY: 10, //文字偏移量
          }),
        });
      } else {
        style = new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 1],
            src: "../../../static/tbox.png",
            scale: 1,
          }),
          //设置图片下面显示的字体样式和内容
          text: new Text({
            text: info.username,
            font: "14px font-size",
            fill: new Fill({
              color: "blue",
            }),
            offsetY: 10, //文字偏移量
          }),
        });
      }
      var vectorLayer = new OlLayerVector({
        source: source,
        style: style,
      });
      map.addLayer(vectorLayer);
    },

    // 3D
    addAsset(groupID, info) {
      var that = this;
      var coord = {
        x: info.x,
        y: info.y,
      };
      var info = {
        x: info.x,
        y: info.y,
        username: info.username,
        projectid: info.projectid,
        gpstime: info.gpstime,
        deveui: info.deveui,
        devtype: info.devtype,
        type: info.type ? info.type : "",
        level: info.newground,
      };

      that.layer = keepFengmapRaw(new fengmap.FMCompositeMarker({
        layout: {
          style: "timage-btext",
          align: "center",
        },
        text: {
          padding: [0, 0, 0, 0],
          plateStrokeWidth: 1,
          content: {
            textAlign: fengmap.FMTextAlign.Center,
            lineSpacing: 2,
            fontSize: 14,
            fontFamily: "Microsoft YaHei",
            fillColor: "rgba(0, 0, 238)",
            text: info.username,
          },
        },
        x: coord.x,
        y: coord.y,
        image: {
          url: "../../../static/beacon1.png",
          size: [100, 100],
        },
        height: 2 / that.scale,
        collision: false,
        anchor: {
          baseon: "image",
          anchor: fengmap.FMMarkerAnchor.CENTER,
        },
      }));
      this.layer.selfAttr = info;
      if (this.showAllGround) {
        var group = this.map3d.getFloor(info.newground);
        this.layer.addTo(group);
        this.layerList.push(this.layer);
      } else {
        var level = this.map3d.getLevel();
        var group = this.map3d.getFloor(level);
        this.layer.addTo(group);
        this.layerList.push(this.layer);
      }
    },

    // 3D
    addTBox(groupID, info) {
      var that = this;
      var coord = {
        x: info.x,
        y: info.y,
      };
      var info = {
        x: info.x,
        y: info.y,
        username: info.username,
        projectid: info.projectid,
        gpstime: info.gpstime,
        deveui: info.deveui,
        devtype: info.devtype,
        type: info.type ? info.type : "",
        level: info.newground,
      };
      let imgsrc;
      if (this.sostype) {
        imgsrc = "../../../static/tboxsos.png";
      } else if (info.status == 3) {
        imgsrc = "../../../static/tboxdown.png";
      } else {
        imgsrc = "../../../static/tbox.png";
      }
      that.layer = keepFengmapRaw(new fengmap.FMCompositeMarker({
        layout: {
          style: "timage-btext",
          align: "center",
        },
        text: {
          padding: [0, 0, 0, 0],
          plateStrokeWidth: 1,
          content: {
            textAlign: fengmap.FMTextAlign.Center,
            lineSpacing: 2,
            fontSize: 14,
            fontFamily: "Microsoft YaHei",
            fillColor: "rgba(0, 0, 238)",
            text: info.username,
          },
        },
        x: coord.x,
        y: coord.y,
        height: 2 / that.scale,
        collision: false,
        anchor: {
          baseon: "image",
          anchor: fengmap.FMMarkerAnchor.CENTER,
        },
        //设置图片路径
        image: {
          url: imgsrc,
          size: [100, 100],
        },
      }));
      this.layer.selfAttr = info;
      if (this.showAllGround) {
        var group = this.map3d.getFloor(info.newground);
        this.layer.addTo(group);
        this.layerList.push(this.layer);
      } else {
        var level = this.map3d.getLevel();
        var group = this.map3d.getFloor(level);
        this.layer.addTo(group);
        this.layerList.push(this.layer);
      }
    },

    clearBtn() {
      this.buildingId = "";
      this.warningBuildingId = "";
      this.warningGround = "";
      this.homeGround = "";
      this.searchLists = {};
      this.perDeveui = "";
      this.assetDeveui = "";
      this.tboxDeveui = "";

      this.closeOldWebsocket();
      this.searchList = {
        deveui: "",
        projectid: this.$store.state.projectid,
        devtype: "",
      };
      this.$route.query.deveui = "";
      this.$route.query.assetDeveui = "";
      this.getBuildingByProjectids();
      this.getMemberNames();
      this.getAssetNames();
    },

    // 定时删除
    delTimeOut() {
      if (this.time > 0) this.applyFilter();
    },
    //删除
    delFeature(e) {
      let LayerArrays = this.map.getLayers().getArray();
      for (let i = 1; i < LayerArrays.length; i++) {
        if (
          e.deveui == LayerArrays[i].getSource().getFeatures()[0].values_.deveui
        ) {
          LayerArrays[i]
            .getSource()
            .getFeatures()
            .forEach(function (feature) {
              LayerArrays[i].getSource().removeFeature(feature);
            });
          this.map.removeLayer(LayerArrays[i]);
        }
      }
    },

    // 删除3D
    delIcon(e) {
      if (!e || !e.deveui) return;
      // forEach 里 splice 会跳过元素，导致旧标记残留（新旧叠加看起来位置没变）
      const remain = [];
      (this.layerList || []).forEach((item) => {
        if (item && item.selfAttr && item.selfAttr.deveui == e.deveui) {
          try {
            item.remove();
          } catch (err) {
            // 标记所属楼层已销毁时 remove 会抛错，忽略即可
          }
        } else {
          remain.push(item);
        }
      });
      this.layerList = remain;
    },
    hexToRgba(hex, opacity) {
      if (!hex) {
        return `rgba(255, 0, 0, ${opacity})`;
      }
      let color = String(hex).replace("#", "");
      if (color.length === 3) {
        color = color
          .split("")
          .map((item) => item + item)
          .join("");
      }
      const rgb = parseInt(color, 16);
      const r = (rgb >> 16) & 0xff;
      const g = (rgb >> 8) & 0xff;
      const b = rgb & 0xff;
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    },
    normalizeFenceOpacity(value) {
      const num = Number(value);
      if (!Number.isFinite(num) || num <= 0 || num > 1) return 1;
      return num;
    },
    escapeFenceName(name) {
      return String(name || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    },
    getFencePolygonCenter(points) {
      if (!points || points.length === 0) {
        return { x: 0, y: 0 };
      }
      var validPoints = points;
      if (
        points.length > 1 &&
        (points[0].x || points[0].pointX) ===
          (points[points.length - 1].x || points[points.length - 1].pointX) &&
        (points[0].y || points[0].pointY) ===
          (points[points.length - 1].y || points[points.length - 1].pointY)
      ) {
        validPoints = points.slice(0, -1);
      }
      var centerX = 0;
      var centerY = 0;
      validPoints.forEach(function (point) {
        centerX += point.x || point.pointX || 0;
        centerY += point.y || point.pointY || 0;
      });
      return {
        x: centerX / validPoints.length,
        y: centerY / validPoints.length,
      };
    },
    ensureFenceLayer2d() {
      if (!this.map) {
        return;
      }
      if (this.fenceVectorLayer) {
        var onMap =
          this.map.getLayers().getArray().indexOf(this.fenceVectorLayer) !== -1;
        if (onMap) {
          return;
        }
        this.fenceVectorLayer = null;
        this.fenceVectorSource = null;
      }
      this.fenceVectorSource = new OlSourceVector();
      this.fenceVectorLayer = new OlLayerVector({
        source: this.fenceVectorSource,
        zIndex: 2,
      });
      this.fenceVectorLayer.set("isElectronicFenceLayer", true);
      this.map.addLayer(this.fenceVectorLayer);
    },
    clearIndoorFences2d() {
      if (this.fenceVectorSource) {
        this.fenceVectorSource.clear();
      }
      this.fenceFeatures2d = [];
      this.fenceManageList = [];
      if (this.fenceVectorLayer && this.map) {
        this.map.removeLayer(this.fenceVectorLayer);
      }
      this.fenceVectorLayer = null;
      this.fenceVectorSource = null;
    },
    clearIndoorFences3d() {
      this.fencePolygonMarkers.forEach(function (marker) {
        try {
          marker.remove();
        } catch (e) {
          console.error("清除电子围栏标记失败:", e);
        }
      });
      this.fencePolygonMarkers = [];
      this.fenceNameMarkers3d.forEach(function (marker) {
        try {
          marker.remove();
        } catch (e) {
          console.error("清除电子围栏名称标记失败:", e);
        }
      });
      this.fenceNameMarkers3d = [];
    },
    loadIndoorFences() {
      var that = this;
      if (!that.groundid || !that.intoProjectid) {
        return;
      }
      getFenceManageAndPointListByPage(
        {
          projectid: that.intoProjectid,
          groundid: that.groundid,
        },
        that.tenantkey_A,
        that.tenantid_A,
        that.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.fenceManageList = res.data.list || [];
          if (that.mapTypes) {
            that.renderIndoorFences2d();
          } else {
            that.renderIndoorFences3d();
          }
        }
      });
    },
    renderIndoorFences2d() {
      var that = this;
      if (!that.map) {
        return;
      }
      that.ensureFenceLayer2d();
      that.fenceFeatures2d.forEach(function (feature) {
        that.fenceVectorSource.removeFeature(feature);
      });
      that.fenceFeatures2d = [];
      if (!that.fenceManageList || that.fenceManageList.length === 0) {
        return;
      }
      that.fenceManageList.forEach(function (fence) {
        if (!fence.list || fence.list.length < 3) {
          return;
        }
        var polygonCoords = fence.list.map(function (point) {
          return [point.pointX || point.x, point.pointY || point.y];
        });
        polygonCoords.push(polygonCoords[0]);
        var polygon = new Polygon([polygonCoords]);
        var feature = new OlFeature(polygon);
        var color = fence.colour || "#FF0000";
        var fenceName = fence.name || "";
        var fenceOpacity = that.normalizeFenceOpacity(fence.opacity);
        feature.setStyle(
          new OlStyleStyle({
            fill: new Fill({
              color: that.hexToRgba(color, fenceOpacity),
            }),
            stroke: new Stroke({
              color: color,
              width: 2,
            }),
            text: fenceName
              ? new Text({
                  text: fenceName,
                  font: "bold 13px Microsoft YaHei, sans-serif",
                  fill: new Fill({
                    color: "#333333",
                  }),
                  stroke: new Stroke({
                    color: "#ffffff",
                    width: 3,
                  }),
                  overflow: true,
                  textAlign: "center",
                  textBaseline: "middle",
                })
              : undefined,
          })
        );
        feature.set("isElectronicFence", true);
        that.fenceVectorSource.addFeature(feature);
        that.fenceFeatures2d.push(feature);
      });
    },
    renderIndoorFences3d() {
      var that = this;
      if (!that.map3d || !that.map3dReady) {
        return;
      }
      that.clearIndoorFences3d();
      if (!that.fenceManageList || that.fenceManageList.length === 0) {
        return;
      }
      try {
        var level = that.map3d.getLevel();
        var group = that.map3d.getFloor(level);
        that.fenceManageList.forEach(function (fence) {
          if (!fence.list || fence.list.length < 3) {
            return;
          }
          var polygonPoints = fence.list.map(function (point) {
            return {
              x: point.pointX || point.x,
              y: point.pointY || point.y,
              z: 0.2,
            };
          });
          polygonPoints.push({
            x: polygonPoints[0].x,
            y: polygonPoints[0].y,
            z: 0.2,
          });
          var polygonMarker = new fengmap.FMPolygonMarker({
            points: polygonPoints,
            color: fence.colour || "#FF0000",
            alpha: that.normalizeFenceOpacity(fence.opacity),
            lineWidth: 2,
            lineColor: fence.colour || "#FF0000",
          });
          polygonMarker.selfAttr = {
            fenceId: fence.id,
            fenceName: fence.name,
            isElectronicFence: true,
          };
          polygonMarker.addTo(group);
          // 必须保持原始对象，Vue3 Proxy 会让 fengmap 内部 dispose 时报错
          that.fencePolygonMarkers.push(keepFengmapRaw(polygonMarker));
          var fenceName = fence.name || "";
          if (fenceName) {
            var center = that.getFencePolygonCenter(polygonPoints);
            var borderColor = fence.colour || "#FF0000";
            var nameHtml =
              '<div style="padding:2px 8px;background:rgba(255,255,255,0.92);border:1px solid ' +
              borderColor +
              ';border-radius:4px;color:#333;font-size:12px;line-height:18px;white-space:nowrap;pointer-events:none;box-shadow:0 1px 3px rgba(0,0,0,0.2);">' +
              that.escapeFenceName(fenceName) +
              "</div>";
            var nameMarker = new fengmap.FMDomMarker({
              x: center.x,
              y: center.y,
              height: 2,
              anchor: fengmap.FMMarkerAnchor.CENTER,
              collision: false,
              domWidth: Math.min(220, Math.max(48, fenceName.length * 14 + 20)),
              domHeight: 28,
              content: nameHtml,
            });
            nameMarker.selfAttr = {
              fenceId: fence.id,
              fenceName: fenceName,
              isNameLabel: true,
            };
            nameMarker.addTo(group);
            that.fenceNameMarkers3d.push(keepFengmapRaw(nameMarker));
          }
        });
      } catch (e) {
        console.error("渲染电子围栏失败:", e);
      }
    },

    getGlbFeatures() {
      if (!this.sourceMap || !this.layerMap) return [];
      return Object.keys(this.sourceMap).flatMap(type =>
        this.layerMap[type]?.getVisible() ? this.sourceMap[type].getFeatures() : []
      );
    },
    getGlbFences() {
      return (this.fenceManageList || []).filter(f => f.list?.length >= 3).map(f => {
        const ring = f.list.map(p => [Number(p.pointX ?? p.x), Number(p.pointY ?? p.y)]);
        ring.push(ring[0]);
        return { ring, color: f.colour || "#ff0000", opacity: this.normalizeFenceOpacity(f.opacity) };
      });
    },
    async loadIndoorFloor(floor, mapInfo) {
      const token = ++this.glbFloorToken;
      this.glbExtent = null;
      this.glbSrc = "";
      const base = host.host.endsWith('/') ? host.host : host.host + '/';
      if (Number(floor.maptype) === 3 || Number(this.buildings.find(b => b.id == this.building)?.buildtype) === 3) {
        const extent = [Number(floor.length), Number(floor.width), Number(floor.reallength), Number(floor.realwidth)];
        if (!extent.every(Number.isFinite) || extent[2] <= extent[0] || extent[3] <= extent[1] || !floor.filetype) {
          this.$message.warning(this.$t('glbUi.invalid'));
          this.loading?.close();
          return false;
        }
        this.glbExtent = extent;
        this.glbSrc = base + 'indoormap/' + floor.filetype;
        // OpenLayers retains the existing device data, animation and filtering logic.
        // Its viewport is hidden while Three.js renders the GLB.
        this.imgUrl = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/%3E';
        this.mapInit(extent[2] - extent[0], extent[3] - extent[1], 1200, 800, mapInfo);
      } else {
        this.imgUrl = base + 'indoormap/' + floor.filetype;
        this.mapInit(floor.length, floor.width, 1200, 800, mapInfo);
      }
      await new Promise(resolve => setTimeout(resolve, 0));
      return token === this.glbFloorToken;
    },
    mapInit(x, y, maxX, maxY, mapInfo) {
      document.oncontextmenu = function (e) {
        return false;
      };
      this.clearIndoorFences2d();
      this.clearIndoorFences3d();
      if (this.map) {
        this.map.setTarget("sss");
      }
      this.destroyMap3d();
      var that = this;
      that.AllSource = new OlSourceVector();
      that.AllLayer = new OlLayerVector({
        source: that.AllSource,
      });
      var extent = this.glbExtent || [0, 0, x, y];
      var projection = new Projection({
        code: "xkcd-image",
        units: "pixels",
        extent: extent,
      });
      setTimeout(() => {
        let xx, yy;
        if (x > maxX - 1 && y > maxY - 1) {
          xx = maxX;
          yy = maxY;
        } else if (x > maxX - 1 && y < maxY - 1) {
          xx = maxX;
          yy = y;
        } else if (x < maxX && y > maxY - 1) {
          yy = maxY;
          xx = x;
        } else if (x < maxX && y < maxY) {
          xx = x;
          yy = y;
        }
        this.$refs.map.style.width = "100%";
        this.$refs.map.style.height = "100%";
        this.map = new Map({
          //加载控件到地图容器中
          controls: defaultControls({
            zoom: false,
          }),
          layers: [
            new ImageLayer({
              source: new Static({
                url: that.imgUrl,
                projection: projection,
                imageExtent: extent,
              }),
            }),
          ],
          target: this.mapName,
          view: new View({
            projection: projection,
            center: getCenter(extent),
            zoom: 2,
            maxZoom: 6,
          }),
        });

        that.AllLayer.setZIndex(10);
        that.map.addLayer(that.AllLayer);
        that.AllFeatures = {};
        this.featureMap = { person: {}, asset: {}, tbox: {} };

        this.sourceMap = {
          person: new OlSourceVector(),
          asset: new OlSourceVector(),
          tbox: new OlSourceVector(),
        };

        this.layerMap = {
          person: new OlLayerVector({
            source: this.sourceMap.person,
            zIndex: 12,
          }),
          asset: new OlLayerVector({
            source: this.sourceMap.asset,
            zIndex: 12,
          }),
          tbox: new OlLayerVector({
            source: this.sourceMap.tbox,
            zIndex: 12,
          }),
        };

        this.map.addLayer(this.layerMap.person);
        this.map.addLayer(this.layerMap.asset);
        this.map.addLayer(this.layerMap.tbox);
        this.loadIndoorFences();

        if (that.warningPoints && that.warningPoints.length) {
          that.warningPoints.forEach((p) => {
            const dtype = Number(p.devtype);
            if (dtype === 4) {
              that.addOrUpdateFeature("tbox", p);
            } else if (dtype === 3) {
              that.addOrUpdateFeature("asset", p);
            } else {
              that.addOrUpdateFeature("person", p);
            }
          });
          that.warningPoints = null;
        } else if (mapInfo && this.searchLists.perDeveui) {
          // this.addIconMarker(this.map, mapInfo);
          this.addOrUpdateFeature("person", mapInfo);
        } else if (mapInfo && this.searchLists.assetDeveui) {
          // this.addIconAsset(this.map, mapInfo);
          this.addOrUpdateFeature("asset", mapInfo);
        } else if (mapInfo && this.searchLists.tboxDeveui) {
          // this.addIconTBox(this.map, mapInfo);
          this.addOrUpdateFeature("tbox", mapInfo);
        }
        this.userMapMouse(this.map);
        this.mapClick();
        this.getData();
        this.loading.close();
      }, 0);
    },
    handlePushData(devicePathList) {
      devicePathList.forEach((device) => {
        const { type, deveui, pathData, info } = device;
        const coordList = pathData.map((p) => [p.x, p.y]);

        if (!coordList || coordList.length < 1) return;

        if (!this.featureMap[type]) this.featureMap[type] = {};
        const feature = this.featureMap[type][deveui];

        if (!feature) {
          console.log("第一次");
          // 第一次出现：创建 Feature，用第一个点初始化
          // const initCoord = coordList[0];
          // const newFeature = new OlFeature({
          //   geometry: new OlGeomPoint(initCoord),
          //   deveui,
          // });

          // newFeature.setStyle(this.getFeatureStyle(type, pathData[0]));

          // if (!this.sourceMap[type])
          //   this.sourceMap[type] = new OlSourceVector();
          // this.sourceMap[type].addFeature(newFeature);
          // this.featureMap[type][deveui] = newFeature;
          // 第一次：使用 info 创建 Feature，定位到 pathData[0]
          const initInfo = Object.assign({}, info, pathData[0]); // 用第一帧位置更新 info
          this.addOrUpdateFeature(type, initInfo);

          if (coordList.length > 1) {
            const restPath = coordList.slice(1);
            const newFeature = this.featureMap[type][deveui];
            this.moveAlongPath(type, deveui, newFeature, restPath, 3000);
          }

          // 如果还有后续路径点，执行动画（注意去掉第一个点）
          if (coordList.length > 1) {
            const restPath = coordList.slice(1);
            const newFeature = this.featureMap[type][deveui];
            this.moveAlongPath(type, deveui, newFeature, restPath, 3000);
          }
        } else {
          // 已存在：直接动画
          if (coordList.length > 1) {
            this.moveAlongPath(type, deveui, feature, coordList, 3000);
          }
        }
      });
    },
    moveAlongPath(type, deveui, feature, coordList, totalDuration = 3000) {
      console.log(type);
      console.log(deveui);
      console.log(feature);
      console.log(coordList);
      console.log(totalDuration);
      if (!coordList || coordList.length < 2) return;

      const geom = feature.getGeometry();
      const steps = coordList.length - 1;
      const stepDuration = totalDuration / steps;
      let currentStep = 0;

      // 初始化 moveTimers[type]
      if (!this.moveTimers[type]) {
        this.moveTimers[type] = {};
      }

      // 停止之前的动画（如有）
      if (this.moveTimers[type][deveui]) {
        cancelAnimationFrame(this.moveTimers[type][deveui]);
        this.moveTimers[type][deveui] = null;
      }

      const moveToNext = () => {
        if (currentStep >= steps) return;

        const start = coordList[currentStep];
        const end = coordList[currentStep + 1];
        const startTime = Date.now();

        const animate = () => {
          const elapsed = Date.now() - startTime;
          const fraction = Math.min(elapsed / stepDuration, 1);
          const current = [
            start[0] + (end[0] - start[0]) * fraction,
            start[1] + (end[1] - start[1]) * fraction,
          ];
          geom.setCoordinates(current);

          if (fraction < 1) {
            this.moveTimers[type][deveui] = requestAnimationFrame(animate);
          } else {
            currentStep++;
            moveToNext();
          }
        };

        animate();
      };

      moveToNext();
    },
    addOrUpdateFeature(type, info) {
      const source = this.sourceMap[type];
      const featureMap = this.featureMap[type];

      const id = info.deveui;
      const coord = [info.x, info.y];

      let feature = featureMap[id];
      console.log("feature", feature);

      if (!feature) {
        feature = new OlFeature({
          geometry: new OlGeomPoint(coord),
          // ...info,
          x: info.x,
          y: info.y,
          username: info.username,
          projectid: info.projectid,
          gpstime: info.gpstime,
          deveui: info.deveui,
          devtype: info.devtype,
          battery: info.battery,
          colour: info.colour,
          status: info.status,
        });

        feature.setStyle(this.getFeatureStyle(type, info));
        source.addFeature(feature);
        featureMap[id] = feature;
        console.log("feature11", featureMap);
        console.log("feature22", this.featureMap);
      } else {
        this.animateMoveFeature(feature, coord);
        // 可更新属性和样式
        feature.set("gpstime", info.gpstime);
        feature.set("battery", info.battery);
        feature.set("username", info.username);
        feature.set("colour", info.colour);
        feature.set("status", info.status);
        feature.setStyle(this.getFeatureStyle(type, info)); // 状态改变重新设 style
      }
    },
    animateMoveFeature(feature, endCoord) {
      const geom = feature.getGeometry();
      const startCoord = geom.getCoordinates();
      const duration = 1000;
      const startTime = Date.now();

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const fraction = Math.min(elapsed / duration, 1);
        const current = [
          startCoord[0] + (endCoord[0] - startCoord[0]) * fraction,
          startCoord[1] + (endCoord[1] - startCoord[1]) * fraction,
        ];
        geom.setCoordinates(current);
        if (fraction < 1) {
          requestAnimationFrame(animate);
        }
      };
      animate();
    },
    // 角色图标：与 3D（fengmap）的 switch 规则保持一致，
    // 但资源统一走本地 static 目录，不再依赖 VUE_APP_ASSET_BASE 云端地址
    // colour 1~10 → static/N.png；11~13 → alarm.png；其它 → user1.png
    colourIcon(colour) {
      const n = Number(colour);
      if (n >= 1 && n <= 10) return `../../../static/${n}.png`;
      if (n === 11 || n === 12 || n === 13) {
        return "../../../static/alarm.png";
      }
      return "../../../static/user1.png";
    },
    getFeatureStyle(type, info) {
      const src = "../../../static/" + indoorDeviceIcon(type, info, this.sostype);

      return new OlStyleStyle({
        image: new OlStyleIcon({
          anchor: [0.5, 1],
          src: src,
          scale: 1,
        }),
        text: new Text({
          text: info.username,
          font: "14px sans-serif",
          fill: new Fill({ color: "blue" }),
          offsetY: 10,
        }),
      });
    },

    isFenceHit(feature, layer) {
      if (layer && layer.get && layer.get("isElectronicFenceLayer")) {
        return true;
      }
      if (feature && feature.get && feature.get("isElectronicFence")) {
        return true;
      }
      return false;
    },
    getClickableFeatureAtPixel(map, pixel) {
      var that = this;
      return map.forEachFeatureAtPixel(pixel, function (feature, layer) {
        if (that.isFenceHit(feature, layer)) {
          return undefined;
        }
        return feature;
      });
    },
    //鼠标经过图标改变鼠标样式
    userMapMouse(map) {
      var that = this;
      map.on("pointermove", function (evt) {
        var feature = that.getClickableFeatureAtPixel(map, evt.pixel);
        if (feature) {
          if (feature.values_.x != "" || feature.values_.x != null) {
            map.getTargetElement().style.cursor = "pointer";
          }
        } else {
          map.getTargetElement().style.cursor = "default";
        }
      });
    },

    //地图上的点击事件
    mapClick() {
      this.map.on("click", (evt) => {
        this.openFeatureInfo(this.getClickableFeatureAtPixel(this.map, evt.pixel));
      });
    },
    openFeatureInfo(feature) {
      var that = this;
        that.battery = "";
        if (feature) {
          if (feature.values_.type == 2) return;
          if (feature.values_.deveui) {
            if (feature.values_.devtype == 1 || feature.values_.devtype == 2) {
              let data = {
                maplabel: feature.values_.deveui,
              };
              //单击获取需要显示的内容
              getMemberInformation(
                data,
                that.tenantkey_A,
                that.tenantid_A,
                that.userName
              ).then((res) => {
                if (res.code == 1001) {
                  that.battery = feature.values_.battery;
                  that.age = that.ages(res.data.member.birthday);
                  that.depart = res.data.member.depart;
                  that.cardno = res.data.member.cardno;
                  that.maplabel = res.data.member.maplabel;
                  that.sexstr =
                    that.i8n == "zh"
                      ? res.data.member.sexstr
                      : res.data.member.ensex;
                  that.tel = res.data.member.tel;
                  that.worktype = res.data.member.worktype;
                  that.username = res.data.member.username;
                  that.gpstime = that.formatDate(feature.values_.gpstime);
                  that.imagePer = res.data.member.filename
                    ? host.host + "profile/" + res.data.member.filename
                    : res.data.member.sex == "1"
                    ? "../../../static/male.png"
                    : res.data.member.sex == "2"
                    ? "../../../static/female.png"
                    : "../../../static/nosex.png";
                  if (res.data.devHealth == null) {
                    that.bracelet_eui = "";
                    that.bracelet_soc = "";
                    that.bracelet_rate = "";
                    that.bracelet_tem = "";
                    that.bracelet_oxygen = "";
                    that.bracelet_time = "";
                    that.showBracelet = false;
                  } else {
                    that.bracelet_eui = res.data.devHealth.wristeui;
                    that.bracelet_soc = res.data.devHealth.soc;
                    that.bracelet_rate = res.data.devHealth.heartrate;
                    that.bracelet_tem = res.data.devHealth.tem;
                    that.bracelet_oxygen = res.data.devHealth.oxygen;
                    that.bracelet_time = that.formatDate(
                      res.data.devHealth.dataTime
                    );

                    that.showBracelet = true;
                  }

                  if (res.data.devGps) {
                  that.objectValue = res.data.devGps.object || '';
                  } else {
                    that.objectValue=''
                  }

                  that.devPer = true;
                  that.devAsset = false;
                  that.devTBox = false;

                  that.visible = true;
                } else {
                  that.$message({
                    message:
                      that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                    type: "error",
                  });
                  return;
                }
              });
            } else if (feature.values_.devtype == 3) {
              let data = {
                beaconid: feature.values_.deveui,
              };
              getAssetOne(
                data,
                that.tenantkey_A,
                that.tenantid_A,
                that.userName
              ).then((res) => {
                if (res.code == 1001) {
                  that.assetName = res.data.name;
                  that.assetType = res.data.type;
                  that.assetModel = res.data.model;
                  that.assetBeaconid = res.data.beaconid;
                  that.assetDepart = res.data.depart;
                  that.assetUser = res.data.username;
                  that.assetTime = that.formatDate(feature.values_.gpstime);
                  that.imageAsset = res.data.filename
                    ? host.host + "profile/" + res.data.filename
                    : "";

                  that.devPer = false;
                  that.showBracelet = false;
                  that.devAsset = true;
                  that.devTBox = false;
                  that.visible = true;
                } else {
                  that.$message({
                    message:
                      that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                    type: "error",
                  });
                  return;
                }
              });
            } else {
              let data = {
                maplabel: feature.values_.deveui,
              };
              getTboxOne(
                data,
                that.tenantkey_A,
                that.tenantid_A,
                that.userName
              ).then((res) => {
                if (res.code == 1001) {
                  that.battery = feature.values_.battery;
                  that.tboxName = res.data.sn;
                  that.tboxType = res.data.type;
                  that.tboxMaplabel = res.data.maplabel;
                  that.tboxTime = that.formatDate(feature.values_.gpstime);
                  that.imageTBox = res.data.filename
                    ? host.host + "profile/" + res.data.filename
                    : "";

                  that.devPer = false;
                  that.showBracelet = false;
                  that.devAsset = false;
                  that.devTBox = true;
                  that.visible = true;
                } else {
                  that.$message({
                    message:
                      that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                    type: "error",
                  });
                  return;
                }
              });
            }
          }
        }
    },
    // utc转本地
    datetimecut(UTCDateString) {
      if (!UTCDateString) {
        return "-";
      }
      function formatFunc(str) {
        return str > 9 ? str : "0" + str;
      }
      var date2 = new Date(UTCDateString);

      var year = date2.getFullYear();
      var mon = formatFunc(date2.getMonth() + 1);
      var day = formatFunc(date2.getDate());
      var hour =
        date2.getHours() < 10 ? "0" + date2.getHours() : date2.getHours();

      var min = formatFunc(date2.getMinutes());
      var sec = formatFunc(date2.getSeconds());
      var dateStr =
        year + "-" + mon + "-" + day + " " + hour + ":" + min + ":" + sec;
      return dateStr;
    },
    //转换时间
    formatDate(time) {
      if (time == null) {
        return "";
      }
      let date = new Date(parseInt(time) * 1000);
      let date2 = date.toUTCString();
      return this.datetimecut(date2);
    },

    //在地图上加载人
    addIconMarkers(map, info) {
      var that = this;
      var startMarker = new OlFeature({
        x: info.x,
        y: info.y,
        username: info.username,
        deveui: info.deveui,
        projectid: info.projectid,
        gpstime: info.gpstime,
        devtype: 1,
        battery: info.battery ? info.battery : "",
        geometry: new OlGeomPoint([info.x, info.y]),
      });
      var source = new OlSourceVector({
        features: [startMarker],
      });
      var style;
      if (info.status == 3) {
        style = new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 1],
            src: "../../../static/user1down.png",
            scale: 1,
          }),
          //设置图片下面显示的字体样式和内容
          text: new Text({
            text: info.username,
            font: "14px font-size",
            fill: new Fill({
              color: "blue",
            }),
            offsetY: 10, //文字偏移量
          }),
        });
      } else {
        style = new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 1],
            // 角色图标统一走本地资源，规则与 3D 一致
            src: this.colourIcon(info.colour),
            scale: 1,
          }),
          //设置图片下面显示的字体样式和内容
          text: new Text({
            text: info.username,
            font: "14px font-size",
            fill: new Fill({
              color: "blue",
            }),
            offsetY: 10, //文字偏移量
          }),
        });
      }

      var vectorLayer = new OlLayerVector({
        source: source,
        style: style,
      });
      map.addLayer(vectorLayer);
    },

    // 在3D地图上加载人
    addMarkers(mapinfo, groupID) {
      var that = this;
      var coord = {
        x: mapinfo.x,
        y: mapinfo.y,
      };
      var info = {
        x: mapinfo.x,
        y: mapinfo.y,
        username: mapinfo.username,
        deveui: mapinfo.deveui,
        projectid: mapinfo.projectid,
        gpstime: mapinfo.gpstime,
        devtype: 1,
        level: mapinfo.newground,
      };
      let imgsrc;
      if (this.sostype) {
        imgsrc = "../../../static/usersos.png";
      } else if (mapinfo.status == 3) {
        imgsrc = "../../../static/user1down.png";
      } else {
        switch (mapinfo.colour) {
          case 1:
            imgsrc = "../../../static/1.png";
            break;
          case 2:
            imgsrc = "../../../static/2.png";
            break;
          case 3:
            imgsrc = "../../../static/3.png";
            break;
          case 4:
            imgsrc = "../../../static/4.png";
            break;
          case 5:
            imgsrc = "../../../static/5.png";
            break;
          case 6:
            imgsrc = "../../../static/6.png";
            break;
          case 7:
            imgsrc = "../../../static/7.png";
            break;
          case 8:
            imgsrc = "../../../static/8.png";
            break;
          case 9:
            imgsrc = "../../../static/9.png";
            break;
          case 10:
            imgsrc = "../../../static/10.png";
            break;
          case 11:
          case 12:
          case 13:
            imgsrc = "../../../static/alarm.png";
            break;
          default:
            imgsrc = "../../../static/user1.png";
            break;
        }
      }
      that.layer = keepFengmapRaw(new fengmap.FMCompositeMarker({
        layout: {
          style: "timage-btext",
          align: "center",
        },
        text: {
          padding: [0, 0, 0, 0],
          plateStrokeWidth: 1,
          content: {
            textAlign: fengmap.FMTextAlign.Center,
            lineSpacing: 2,
            fontSize: 14,
            fontFamily: "Microsoft YaHei",
            fillColor: "rgba(0, 0, 238)",
            text: info.username,
          },
        },
        x: coord.x,
        y: coord.y,
        height: 1.7 / that.scale,
        collision: false,
        anchor: {
          baseon: "image",
          anchor: fengmap.FMMarkerAnchor.CENTER,
        },
        //设置图片路径
        image: {
          url: imgsrc,
          size: [100, 100],
        },
      }));
      this.layer.selfAttr = info;
      if (this.showAllGround) {
        var group = this.map3d.getFloor(mapinfo.newground);
        this.layer.addTo(group);
        this.layerList.push(this.layer);
      } else {
        var level = this.map3d.getLevel();
        var group = this.map3d.getFloor(level);
        this.layer.addTo(group);
        this.layerList.push(this.layer);
      }
    },

    //在地图上加资产
    addIconAssets(map, info) {
      var that = this;
      var startMarker = new OlFeature({
        x: info.x,
        y: info.y,
        username: info.username,
        projectid: info.projectid,
        gpstime: info.gpstime,
        deveui: info.deveui,
        devtype: 3,
        battery: info.battery ? info.battery : "",
        geometry: new OlGeomPoint([info.x, info.y]),
      });
      var source = new OlSourceVector({
        features: [startMarker],
      });
      var style = new OlStyleStyle({
        image: new OlStyleIcon({
          anchor: [0.5, 1],
          src: "../../../static/beacon1.png",
          scale: 1,
        }),
        //设置图片下面显示的字体样式和内容
        text: new Text({
          text: info.username,
          font: "14px font-size",
          fill: new Fill({
            color: "blue",
          }),
          offsetY: 10, //文字偏移量
        }),
      });
      var vectorLayer = new OlLayerVector({
        source: source,
        style: style,
      });
      map.addLayer(vectorLayer);
    },

    // 在3D地图上加载资产
    addAssets(mapinfo, groupID) {
      var that = this;
      var coord = {
        x: mapinfo.x,
        y: mapinfo.y,
      };
      var info = {
        x: mapinfo.x,
        y: mapinfo.y,
        username: mapinfo.username,
        projectid: mapinfo.projectid,
        gpstime: mapinfo.gpstime,
        deveui: mapinfo.deveui,
        devtype: 3,
        level: mapinfo.newground,
      };

      that.layer = keepFengmapRaw(new fengmap.FMCompositeMarker({
        layout: {
          style: "timage-btext",
          align: "center",
        },
        text: {
          padding: [0, 0, 0, 0],
          plateStrokeWidth: 1,
          content: {
            textAlign: fengmap.FMTextAlign.Center,
            lineSpacing: 2,
            fontSize: 14,
            fontFamily: "Microsoft YaHei",
            fillColor: "rgba(0, 0, 238)",
            text: mapinfo.username,
          },
        },
        x: coord.x,
        y: coord.y,
        image: {
          url: "../../../static/beacon1.png",
          size: [100, 100],
        },
        height: 2 / that.scale,
        collision: false,
        anchor: {
          baseon: "image",
          anchor: fengmap.FMMarkerAnchor.CENTER,
        },
      }));

      this.layer.selfAttr = info;
      if (this.showAllGround) {
        var group = this.map3d.getFloor(mapinfo.newground);
        this.layer.addTo(group);
        this.layerList.push(this.layer);
      } else {
        var level = this.map3d.getLevel();
        var group = this.map3d.getFloor(level);
        this.layer.addTo(group);
        this.layerList.push(this.layer);
      }
    },

    //获取楼栋
    getBuildingByProjectids() {
      var that = this;
      let data = {
        tenantid: this.$store.state.intoProjectTenantid,
        projectid: this.$store.state.intoProjectid,
      };
      getBuildingByProjectid(
        data,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.buildings = res.data;
          if (that.$route.query.deveui) return;
          if (that.$route.query.assetDeveui) return;
          if (that.buildingId && that.homeGround) {
            // 判断首页点击最多楼层跳转过来
            var found = that.buildings.find(function (item) {
              return item.id == that.buildingId;
            });
            //筛选首页点击的对应的楼栋，判断采用2D还是3D地图
            if ((found.buildtypestr == "2D" || Number(found.buildtype) === 3)) {
              that.mapTypes = true;
              that.getGroundLists(that.buildingId, that.homeGround);
            } else if (found.buildtypestr == "3D") {
              that.showAllGround = found.flag;
              that.mapTypes = false;
              that.getMapid(found.id);
              that.getGroundLists3D(that.buildingId, that.homeGround);
            }
          } else if (that.buildingId) {
            //判断是否为首页点击地图跳转过来
            var found = that.buildings.find(function (item) {
              return item.id == that.buildingId;
            });
            //筛选首页点击的对应的楼栋，判断采用2D还是3D地图
            if ((found.buildtypestr == "2D" || Number(found.buildtype) === 3)) {
              that.mapTypes = true;
              that.getGroundLists(that.buildingId);
            } else if (found.buildtypestr == "3D") {
              that.showAllGround = found.flag;
              that.mapTypes = false;
              that.getMapid(found.id);
              that.getGroundLists3D(that.buildingId);
            }
          } else if (that.warningBuildingId && that.warningGround) {
            // 判断是否为告警信息（人员聚集）页面跳转
            var found = that.buildings.find(function (item) {
              return item.id == that.warningBuildingId;
            });
            //筛选对应的楼栋，判断采用2D还是3D地图
            if ((found.buildtypestr == "2D" || Number(found.buildtype) === 3)) {
              that.mapTypes = true;
              that.getGroundLists(that.warningBuildingId, that.warningGround);
            } else if (found.buildtypestr == "3D") {
              that.showAllGround = found.flag;
              that.mapTypes = false;
              that.getMapid(found.id);
              that.getGroundLists3D(that.warningBuildingId, that.warningGround);
            }
          } else if (
            this.$route.query.deveui ||
            this.$route.query.assetDeveui ||
            this.$route.query.tboxDeveui
          ) {
            return;
          } else {
            // 默认选择第一栋楼,判断采用2D还是3D地图
            if ((that.buildings[0].buildtypestr == "2D" || Number(that.buildings[0].buildtype) === 3)) {
              that.mapTypes = true;
              that.getGroundLists(that.buildings[0].id);
            } else if (that.buildings[0].buildtypestr == "3D") {
              that.showAllGround = that.buildings[0].flag;
              that.mapTypes = false;
              that.getMapid(that.buildings[0].id);
              that.getGroundLists3D(that.buildings[0].id);
            }
          }
        }
      });
    },

    destroyFengmapFloorToolbar() {
      try {
        const ctrl = this.scrollFloorControl;
        if (ctrl && typeof ctrl.remove === "function") {
          ctrl.remove();
        }
      } catch (e) {
        // ignore toolbar remove errors
      }
      this.scrollFloorControl = null;
      document
        .querySelectorAll("#fengMap .fm-control-groups, .mapConentD .fm-control-groups")
        .forEach((el) => el.remove());
    },
    destroyMap3d() {
      this.map3dReady = false;
      this.clearIndoorFences3d();
      this.destroyFengmapFloorToolbar();
      try {
        if (this.map3d && typeof this.map3d.dispose === "function") {
          this.map3d.dispose();
        }
      } catch (e) {
        // ignore map dispose errors
      }
      this.map3d = null;
      this.destroyFengmapFloorToolbar();
    },
    getMap3dLevelSafe() {
      if (!this.map3d || !this.map3dReady) {
        return null;
      }
      try {
        const level = this.map3d.getLevel();
        return level == null ? null : level;
      } catch (e) {
        return null;
      }
    },
    // 点击楼栋，判断楼栋是2D还是3D
    getGrounds(val) {
      var that = this;
      if (val == null || val === "") {
        return;
      }
      this.map3dLoadToken += 1;
      this.glbSrc = "";
      this.glbFloorToken++;
      var found = this.buildings.find(function (item) {
        return item.id == val;
      });
      if (!found) {
        return;
      }
      if ((found.buildtypestr == "2D" || Number(found.buildtype) === 3)) {
        if (that.map) {
          that.map.setTarget("sss");
        }
        that.destroyMap3d();
        this.mapTypes = true;
        this.getGroundLists(val);
      } else if (found.buildtypestr == "3D") {
        if (that.map) {
          that.map.setTarget("sss");
        }
        that.destroyMap3d();

        this.showAllGround = found.flag;
        this.mapTypes = false;
        that.getMapid(found.id);
        this.getGroundLists3D(val, "", found);
      }
    },
    //获取楼层
    getGroundLists(val, ground) {
      this.closeOldWebsocket();
      var that = this;
      this.isactive = val;
      let data = {
        buildid: val,
      };
      getGroundList(
        data,
        that.tenantkey_A,
        that.tenantid_A,
        that.userName
      ).then((res) => {
        if (res.code == 1001) {
          //没有楼层数据 置空楼层人数列表
          if (res.data.length == 0) {
            that.groundData = [];
          }
          that.grounds = res.data.reverse();
          that.building = val;
          if (ground) {
            that.getBuildGroundLists(ground);
          } else {
            that.getBuildGroundLists(res.data[res.data.length - 1]);
          }
        }
      });
    },
    //获取楼层3D
    getGroundLists3D(val, ground, found) {
      var that = this;
      const loadToken = this.map3dLoadToken;
      that.groundListCopy = [];
      this.closeOldWebsocket();
      var that = this;
      this.isactive = val;
      that.closeOldWebsocket();
      let data = {
        buildid: val,
      };
      getGround(data, that.tenantkey_A, that.tenantid_A, that.userName).then(
        (res) => {
          if (loadToken !== that.map3dLoadToken) {
            return;
          }
          if (res.code == 1001) {
            for (let i = 0; i < res.data.length; i++) {
              let groundinfo = {
                groundid: res.data[i].id,
                ground: res.data[i].ground,
                newground: i + 1,
              };
              that.groundListCopy.push(groundinfo);
            }
            that.scale = res.data[0].scale;
            if (that.showAllGround) {
              // 显示全部楼层时
              that.destroyMap3d();
              if (that.$route.query.deveui) {
                that.perDeveui = "";
              }
              if (that.$route.query.assetDeveui) {
                that.assetDeveui = "";
              }
              that.closeOldWebsocket();

              that.building = val;
              that.fmapId = res.data[0].filename;
              that.themeId = res.data[0].filetype;
              that.loadingFun();
              that.onmap(
                that.$store.state.intoProjectid,
                "",
                "",
                res.data[0].appname,
                res.data[0].mapkey,
                that.groundListCopy,
                loadToken
              );
              that.wsuri = host.ws + "map/build_" + val;

              that.initWebsocket();
            } else {
              getGroundList(
                data,
                that.tenantkey_A,
                that.tenantid_A,
                that.userName
              ).then((res) => {
                if (loadToken !== that.map3dLoadToken) {
                  return;
                }
                if (res.code == 1001) {
                  that.grounds = res.data.reverse();
                  that.building = val;
                  if (ground) {
                    that.getBuildGroundLists3D(ground);
                  } else {
                    that.getBuildGroundLists3D(that.groundListCopy[0].ground);
                  }
                }
              });
            }
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        }
      );
    },

    //获取楼层详情3D
    getBuildGroundLists3D(val) {
      this.ground = val;
      const loadToken = this.map3dLoadToken;
      this.destroyMap3d();
      if (this.$route.query.deveui) {
        this.perDeveui = "";
      }
      if (this.$route.query.assetDeveui) {
        this.assetDeveui = "";
      }
      this.closeOldWebsocket();
      this.tableData = [
        {
          id: "-1",
          name: this.$t("LocationIndoor.Totalnumber"),
          num: "0",
        },
        {
          id: "-2",
          name: this.$t("LocationIndoor.Totalassets"),
          num: "0",
        },
        {
          id: "-3",
          name: this.$t("LocationIndoor.Totalvehicle"),
          num: "0",
        },
        {
          id: "-4",
          name: this.$t("LocationIndoor.Jobs1"),
          num: "0",
          children: [],
        },
        {
          id: "-5",
          name: this.$t("LocationIndoor.department"),
          num: "0",
          children: [],
        },
        {
          id: "-6",
          name: this.$t("LocationIndoor.assets1"),
          num: "0",
          children: [],
        },
      ];
      if (val) {
        this.isactiveGround = val;
        // 切换楼层取消时间筛选，类型筛选保留
        this.resetTimeFilter();
        var that = this;
        let data = {
          projectid: this.intoProjectid,
          buildid: this.building,
          ground: val,
        };
        getBuildGroundList(
          data,
          this.tenantkey_A,
          this.tenantid_A,
          this.userName
        ).then((res) => {
          if (loadToken !== that.map3dLoadToken) {
            return;
          }
          if (res.code == 1001) {
            if (res.data.list.length > 0) {
              that.groundid = res.data.list[0].id;
              that.fmapId = res.data.list[0].filename;
              that.themeId = res.data.list[0].filetype;
              that.wsuri = host.ws + "map/" + that.groundid;
              that.scale = res.data.list[0].scale;
              that.closeOldWebsocket();
              setTimeout(() => {
                if (loadToken !== that.map3dLoadToken) {
                  return;
                }
                let focusGroupID = that.groundListCopy.find(function (item) {
                  return item.ground == val;
                });
                that.loadingFun();
                that.onmap(
                  that.$store.state.intoProjectid,
                  focusGroupID.newground,
                  "",
                  res.data.list[0].appname,
                  res.data.list[0].mapkey,
                  that.groundListCopy,
                  loadToken
                );
                that.initWebsocket();
              }, 1);
            }
          }
        });
      }
    },
    //加载3D地图
    onmap(projectid, groundVal, mapInfo, appname, mapkey, groundList, loadToken) {
      var that = this;
      if (loadToken == null) {
        this.map3dLoadToken += 1;
        loadToken = this.map3dLoadToken;
      } else if (loadToken !== this.map3dLoadToken) {
        return;
      }
      if (this.dataTimer) {
        clearInterval(this.dataTimer);
        this.dataTimer = null;
      }
      that.isDepartmentData = false;
      that.isRoleData = false;
      that.isSosData = false;
      that.isAllData = false;
      document.oncontextmenu = function (e) {
        return false;
      };
      if (this.map) {
        this.map.setTarget("sss");
      }
      this.destroyMap3d();
      let ground;
      if (groundVal) {
        ground = groundVal;
      } else {
        ground = 1;
      }
      this.groundVals = ground;
      var that = this;
      let newGroundList = [];
      groundList.forEach((item) => {
        newGroundList.push(item.newground);
      });

      // 等 3D 容器显示后再初始化，避免 WebGL 在隐藏/半宽容器里初始化后黑屏
      this.$nextTick(() => {
        requestAnimationFrame(() => {
          if (loadToken !== that.map3dLoadToken) {
            return;
          }
          const container = document.getElementById("fengMap");
          if (!container) {
            that.loading.close();
            return;
          }
          container.style.width = "100%";
          container.style.height = "100%";
          container.style.margin = "0";

          var mapOpation = applyFengmapLocalLoad({
            container: container,
            level: ground,
            visibleLevels: that.showAllGround ? newGroundList : [ground],
            appName: appname,
            key: mapkey,
            mapID: that.fmapId,
            themeID: that.themeId,
            highlightPicker: ["hover"],
            floorSpace: 5,
            zoomRange: [1, 25],
            buildingOptions: {
              level: ground,
              floorSpace: 5,
            },
          });
          that.map3d = markRaw(new fengmap.FMMap(mapOpation));
          that.map3dReady = false;
          that.map3d.on("loaded", function () {
            if (loadToken !== that.map3dLoadToken) {
              return;
            }
            that.map3dReady = true;
            console.log("地图加载完成");
            try {
              if (that.showAllGround) {
                let bound = that.map3d.getBound();
                that.map3d.setFitView(bound);
              } else {
                const level = that.map3d.getLevel() || ground || 1;
                let bound = that.map3d.getFloor(level).getBound();
                that.map3d.setFitView(bound);
              }
            } catch (e) {
              // ignore fit view errors
            }
            that.loading.close();
            that.loadScrollFloorCtrl();
            that.loadIndoorFences();
            if (projectid) {
              that.getData();
              if (that.intoProjectType == 1) {
                that.getDevGpsLocation3D(that.groundid, that.map3d.getLevel());
              } else if (that.intoProjectType == 2) {
                that.getBeaconGpss3D(that.groundid, that.map3d.getLevel());
              }
            }

            that.groundListCopy.forEach((item) => {
              if (mapInfo && item.ground == mapInfo.ground) {
                mapInfo.newground = item.newground;
              }
            });
            if (that.warningPoints && that.warningPoints.length) {
              that.warningPoints.forEach((p) => {
                that.groundListCopy.forEach((item) => {
                  if (item.ground == p.ground || item.groundid == p.groundid) {
                    p.newground = item.newground;
                  }
                });
                const dtype = Number(p.devtype);
                if (dtype === 4) {
                  that.addTBox(groundVal, p);
                } else if (dtype === 3) {
                  that.addAsset(groundVal, p);
                } else {
                  that.addMarker(groundVal, p);
                }
              });
              that.warningPoints = null;
            } else if (mapInfo && that.searchLists.perDeveui) {
              that.addMarker(groundVal, mapInfo);
            } else if (mapInfo && that.searchLists.assetDeveui) {
              that.addAsset(groundVal, mapInfo);
            } else if (mapInfo && that.searchLists.tboxDeveui) {
              that.addTBox(groundVal, mapInfo);
            }
          });

          that.map3d.on("levelChanged", function (event) {
            if (that.showAllGround) return;
            that.closeOldWebsocket();
            that.layerList.forEach((item) => {
              item.remove();
            });
            that.layerList = [];

            let focusGroupID = that.groundListCopy.find(function (item) {
              return item.newground == that.map3d.getLevel();
            });
            if (!focusGroupID) {
              return;
            }
            that.groundVals = focusGroupID.ground;

            let bound = that.map3d.getFloor(focusGroupID.newground).getBound();
            that.map3d.setFitView(bound, {
              animate: true,
              finish: function () {
                that.getBuildGroundListsAll(that.groundVals, that.building);
                that.getData();
              },
            });
          });

          that.map3d.on("click", function (event) {
            var targets = event.targets || [];
            var marker = targets.find(function (item) {
              if (!item) {
                return false;
              }
              if (
                item.selfAttr &&
                (item.selfAttr.isElectronicFence || item.selfAttr.isNameLabel)
              ) {
                return false;
              }
              return item.type == "64" || item.type == "8";
            });
            if (marker) {
              that.setNewMarker = false;
              if (event.mouseEvent.button == 0) {
                that.addPopInfoWindowLeft(marker);
              }
            }
          });
        });
      });
    },

    // loading状态
    loadingFun() {
      this.loading = this.$loading({
        lock: true,
        text: "Loading",
        spinner: "el-icon-loading",
        background: "rgba(0,0,0,0.7)",
      });
    },

    // 3D地图鼠标左键单击信息框
    addPopInfoWindowLeft(marker) {
      var that = this;
      if (marker.selfAttr.type == 2) return;
      if (marker.selfAttr.devtype == 1 || marker.selfAttr.devtype == 2) {
        let data = {
          maplabel: marker.selfAttr.deveui,
        };
        //单击获取需要显示的内容
        getMemberInformation(
          data,
          that.tenantkey_A,
          that.tenantid_A,
          that.userName
        ).then((res) => {
          if (res.code == 1001) {
            that.age = that.ages(res.data.member.birthday);
            that.depart = res.data.member.depart;
            that.cardno = res.data.member.cardno;
            that.maplabel = res.data.member.maplabel;
            that.sexstr =
              that.i8n == "zh" ? res.data.member.sexstr : res.data.member.ensex;
            that.tel = res.data.member.tel;
            that.worktype = res.data.member.worktype;
            that.username = res.data.member.username;
            that.gpstime = that.formatDate(marker.selfAttr.gpstime);
            that.battery = marker.selfAttr.battery || "";
            that.imagePer = res.data.member.filename
              ? host.host + "profile/" + res.data.member.filename
              : res.data.member.sex == "1"
              ? "../../../static/male.png"
              : res.data.member.sex == "2"
              ? "../../../static/female.png"
              : "../../../static/nosex.png";
            if (res.data.devHealth == null) {
              that.bracelet_eui = "";
              that.bracelet_soc = "";
              that.bracelet_rate = "";
              that.bracelet_tem = "";
              that.bracelet_oxygen = "";
              that.bracelet_time = "";
              that.showBracelet = false;
            } else {
              that.bracelet_eui = res.data.devHealth.wristeui;
              that.bracelet_soc = res.data.devHealth.soc;
              that.bracelet_rate = res.data.devHealth.heartrate;
              that.bracelet_tem = res.data.devHealth.tem;
              that.bracelet_oxygen = res.data.devHealth.oxygen;
              that.bracelet_time = that.formatDate(res.data.devHealth.dataTime);

              that.showBracelet = true;
            }
            if (res.data.devGps) {
                  that.objectValue = res.data.devGps.object || '';
                  } else {
                    that.objectValue=''
                  }
            that.devPer = true;
            that.devAsset = false;
            that.devTBox = false;
            that.visible = true;
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
            return;
          }
        });
      } else if (marker.selfAttr.devtype == 3) {
        let data = {
          beaconid: marker.selfAttr.deveui,
        };
        getAssetOne(
          data,
          that.tenantkey_A,
          that.tenantid_A,
          that.userName
        ).then((res) => {
          if (res.code == 1001) {
            that.assetName = res.data.name;
            that.assetType = res.data.type;
            that.assetModel = res.data.model;
            that.assetBeaconid = res.data.beaconid;
            that.assetDepart = res.data.depart;
            that.assetUser = res.data.username;
            that.assetTime = that.formatDate(marker.selfAttr.gpstime);
            that.imageAsset = res.data.filename
              ? host.host + "profile/" + res.data.filename
              : "";

            that.devPer = false;
            that.showBracelet = false;
            that.devAsset = true;
            that.devTBox = false;
            that.visible = true;
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
            return;
          }
        });
      } else {
        let data = {
          maplabel: marker.selfAttr.deveui,
        };
        getTboxOne(data, that.tenantkey_A, that.tenantid_A, that.userName).then(
          (res) => {
            if (res.code == 1001) {
              that.battery = marker.selfAttr.battery || "";
              that.tboxName = res.data.sn;
              that.tboxType = res.data.type;
              that.tboxMaplabel = res.data.maplabel;
              that.tboxTime = that.formatDate(marker.selfAttr.gpstime);
              that.imageTBox = res.data.filename
                ? host.host + "profile/" + res.data.filename
                : "";

              that.devPer = false;
              that.showBracelet = false;
              that.devAsset = false;
              that.devTBox = true;
              that.visible = true;
            } else {
              that.$message({
                message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                type: "error",
              });
              return;
            }
          }
        );
      }
    },

    //加载滚动楼层控制
    loadScrollFloorCtrl() {
      var scrollFloorCtlOpt = {
        floorButtonCount: 5,
        position: fengmap.FMControlPosition.RIGHT_TOP,
        needAllLayerBtn: false,
        viewModeControl: true,
        floorModeControl: true,
        offset: {
          x: -20,
          y: 20,
        },
      };
      this.destroyFengmapFloorToolbar();
      this.scrollFloorControl = markRaw(new fengmap.FMToolbar(scrollFloorCtlOpt));
      this.scrollFloorControl.addTo(this.map3d);
      this.$nextTick(() => {
        const groups = document.querySelectorAll(
          "#fengMap .fm-control-groups, .mapConentD .fm-control-groups"
        );
        groups.forEach((el) => {
          el.style.zIndex = "30";
          el.style.pointerEvents = "auto";
          el.style.marginLeft = "0";
          el.style.marginRight = "0";
        });
      });
    },

    //获取楼层详情
    getBuildGroundLists(val) {
      this.ground = val;
      if (this.$route.query.deveui) {
        this.perDeveui = "";
      }
      if (this.$route.query.assetDeveui) {
        this.assetDeveui = "";
      }
      this.closeOldWebsocket();
      this.tableData = [
        {
          id: "-1",
          name: this.$t("LocationIndoor.Totalnumber"),
          num: "0",
        },
        {
          id: "-2",
          name: this.$t("LocationIndoor.Totalassets"),
          num: "0",
        },
        {
          id: "-3",
          name: this.$t("LocationIndoor.Totalvehicle"),
          num: "0",
        },
        {
          id: "-4",
          name: this.$t("LocationIndoor.Jobs1"),
          num: "0",
          children: [],
        },
        {
          id: "-5",
          name: this.$t("LocationIndoor.department"),
          num: "0",
          children: [],
        },
        {
          id: "-6",
          name: this.$t("LocationIndoor.assets1"),
          num: "0",
          children: [],
        },
      ];
      if (val) {
        this.isactiveGround = val;
        // 切换楼层取消时间筛选，类型筛选保留
        this.resetTimeFilter();
        var that = this;
        let data = {
          projectid: this.intoProjectid,
          buildid: this.building,
          ground: val,
        };
        getBuildGroundList(
          data,
          this.tenantkey_A,
          this.tenantid_A,
          this.userName
        ).then(async (res) => {
          if (res.code == 1001) {
            if (that.map) {
              that.map.setTarget("mapppppp");
            }
            if (res.data.list.length > 0) {
              const base = host.host && host.host.endsWith('/') ? host.host : (host.host + '/');
              that.imgUrl =
                base + "indoormap/" + res.data.list[0].filetype;
              that.groundid = res.data.list[0].id;
              that.loadingFun();
              if (!(await that.loadIndoorFloor(res.data.list[0]))) return;
              that.wsuri = host.ws + "map/" + that.groundid;
              that.initWebsocket();
              if (that.intoProjectType == 1) {
                //正向项目
                that.getDevGpsLocation(that.groundid);
              } else if (that.intoProjectType == 2) {
                //反向项目
                that.getBeaconGpss(that.groundid, that.ground);
              }
              that.getGroundDevNums(that.groundid);
              if (that.timer) {
                clearInterval(that.timer);
                that.timer = null;
              }
              if (that.groundShow) {
                that.timer = setInterval(() => {
                  that.getGroundDevNums(that.groundid);
                }, 5000);
              }
            } else {
              that.$message({
                message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                type: "error",
              });
            }
          }
        });
      } else {
        if (this.map) {
          this.map.setTarget("mapppppp");
        }
      }
    },

    //获取最后一次位置信息,正向项目
    getDevGpsLocation(val) {
      var that = this;
      let data = {
        projectid: this.$store.state.projectid,
        buildid: this.building,
        groundid: val,
        gpstype: 1,
        devtype: 0,
        time: this.time,
      };
      getLastDevGps(
        data,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001) {
          this.mapInfo = res.data;
          for (let i = 0; i < this.mapInfo.length; i++) {
            if (this.mapInfo[i].devtype === 4) {
              // that.addIconTBox(that.map, this.mapInfo[i]);
              that.addOrUpdateFeature("tbox", this.mapInfo[i]);
            }
            if (this.mapInfo[i].devtype === 1) {
              // that.addIconMarkers(that.map, this.mapInfo[i]);
              that.addOrUpdateFeature("person", this.mapInfo[i]);
            }
            if (this.mapInfo[i].devtype === 3) {
              // that.addIconAssets(that.map, this.mapInfo[i]);
              that.addOrUpdateFeature("asset", this.mapInfo[i]);
            }
          }
          that.applyFilter();
        }
      });
    },

    //获取最后一次位置信息,正向项目,3D
    getDevGpsLocation3D(val, groupID) {
      var that = this;
      let data = {
        projectid: this.$store.state.projectid,
        buildid: this.building,
        groundid: this.showAllGround ? "" : val,
        gpstype: 1,
        devtype: 0,
        time: this.time,
      };
      getLastDevGps(
        data,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001) {
          let mapInfo = res.data;
          for (let i = 0; i < mapInfo.length; i++) {
            that.groundListCopy.forEach((item) => {
              if (item.ground == mapInfo[i].ground) {
                mapInfo[i].newground = item.newground;
              }
            });

            if (mapInfo[i].devtype === 4) {
              that.addTBox(groupID, mapInfo[i]);
            }
            if (mapInfo[i].devtype === 1) {
              that.addMarkers(mapInfo[i], groupID);
            }
            if (mapInfo[i].devtype === 3) {
              that.addAssets(mapInfo[i], groupID);
            }
          }
          that.applyFilter();
        }
      });
    },

    //获取最后一次位置信息,反向项目
    getBeaconGpss(val) {
      var that = this;
      let data = {
        projectid: this.$store.state.projectid,
        buildid: this.building,
        groundid: val,
        gpstype: 1,
        devtype: 0,
        time: this.time,
      };
      getLastDevGps(
        data,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001) {
          this.mapInfo = res.data;
          for (let i = 0; i < this.mapInfo.length; i++) {
            if (this.mapInfo[i].devtype === 4) {
              // that.addIconTBox(that.map, this.mapInfo[i]);
              that.addOrUpdateFeature("tbox", this.mapInfo[i]);
            }
            if (this.mapInfo[i].devtype === 2) {
              // that.addIconMarkers(that.map, this.mapInfo[i]);
              that.addOrUpdateFeature("person", this.mapInfo[i]);
            }
            if (this.mapInfo[i].devtype === 3) {
              // that.addIconAssets(that.map, this.mapInfo[i]);
              that.addOrUpdateFeature("asset", this.mapInfo[i]);
            }
          }
          that.applyFilter();
        }
      });
    },

    //获取最后一次位置信息,反向项目,3D
    getBeaconGpss3D(val, groupID) {
      var that = this;
      let data = {
        projectid: this.$store.state.projectid,
        buildid: this.building,
        groundid: this.showAllGround ? "" : val,
        gpstype: 1,
        devtype: 0,
        time: this.time,
      };
      getLastDevGps(
        data,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001) {
          let mapInfo = res.data;

          for (let i = 0; i < mapInfo.length; i++) {
            that.groundListCopy.forEach((item) => {
              if (item.ground == mapInfo[i].ground) {
                mapInfo[i].newground = item.newground;
              }
            });
            if (mapInfo[i].devtype === 4) {
              that.addTBox(groupID, mapInfo[i]);
            }
            if (mapInfo[i].devtype === 1) {
              that.addMarkers(mapInfo[i], groupID);
            }
            if (mapInfo[i].devtype === 3) {
              that.addAssets(mapInfo[i], groupID);
            }
          }
          that.applyFilter();
        }
      });
    },
    getSummaries(param) {
      var that = this;
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = that.$t("floormanagement.value3");
          return;
        }
        const values = data.map((item) => Number(item[column.property]));
        if (!values.every((value) => isNaN(value))) {
          sums[index] = values.reduce((prev, curr) => {
            const value = Number(curr);
            if (!isNaN(value)) {
              return prev + curr;
            } else {
              return prev;
            }
          }, 0);
          // sums[index] += " ";
        } else {
          sums[index] = "N/A";
        }
      });

      return sums;
    },
    //地图右方显示当前楼层人数，不同角色的人数，不同部门的人数，不同类型的资产数
    getGroundDevNums(val) {
      this.groundInfoList1 = [];
      this.groundInfoList2 = [];
      this.groundInfoList3 = [];
      let time = Math.floor(new Date().getTime() / 1000);
      let data = {
        projectid: this.$store.state.projectid,
        buildid: this.building,
        groundid: val,
        gpstype: 1,
        devtype: 0,
        time: time,
      };
      var that = this;
      getCountNum(data, this.tenantkey_A, this.tenantid_A, this.userName).then(
        (res) => {
          if (res.code == 1001) {
            let allDev = 0,
              allTbox = 0,
              allAsset = 0;
            let list = res.data.groundlist;
            list.forEach((item) => {
              allDev += item.devnum;
              allTbox += item.tboxnum;
              allAsset += item.assetnum;
              if (item.ground > 0) {
                item.ground = "F" + item.ground;
              } else {
                item.ground = "B" + Math.abs(item.ground);
              }
            });
            that.groundData = list;
            that.groundData.reverse();

            that.tableData[0].num = res.data.devnum;
            that.tableData[1].num = res.data.assetnum;
            that.tableData[2].num = res.data.tboxnum;
            if (res.data.list) {
              let groundInfoList = res.data.list;
              let arr2 = [];
              let arr3 = [];
              let arr4 = [];
              if (groundInfoList.length > 0) {
                this.echartsInit(groundInfoList);
                for (let i = 0; i < groundInfoList.length; i++) {
                  switch (groundInfoList[i].type) {
                    case 1:
                      arr2.push(groundInfoList[i]);
                      that.tableData[3].children = arr2;
                      that.tableData[3].num = arr2.length;
                      break;
                    case 2:
                      arr3.push(groundInfoList[i]);
                      that.tableData[4].children = arr3;
                      that.tableData[4].num = arr3.length;
                      break;
                    case 3:
                      arr4.push(groundInfoList[i]);
                      that.tableData[5].children = arr4;
                      that.tableData[5].num = arr4.length;
                      break;
                    default:
                      break;
                  }
                }
              } else {
                that.tableData[2].num = 0;
                that.tableData[3].num = 0;
                that.tableData[4].num = 0;
              }
            } else {
              that.tableData[0].num = 0;
              that.tableData[1].num = 0;
              that.tableData[2].num = 0;
              that.tableData[3].num = 0;
              that.tableData[4].num = 0;
            }
            if (that.tableData[0].num > 0 || that.tableData[1].num > 0) {
              if (!that.showEcharts) {
                that.show_echart = "<";
              } else {
                that.show_echart = ">";
              }
            } else {
              that.show_echart = "<";
            }
          }
        }
      );
    },

    //获取姓名下拉框
    getMemberNames() {
      var that = this;
      let data = {
        projectid: this.$store.state.projectid,
      };
      getMemberNameId(
        data,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.userList = res.data.map((item) => {
            return {
              value: `${item.maplabel}`,
              maplabel: `${item.maplabel}`,
              username: `${item.username}`,
            };
          });
          for (let i = that.userList.length - 1; i > -1; i--) {
            if (
              that.userList[i].maplabel == "" ||
              that.userList[i].maplabel == null ||
              that.userList[i].maplabel == undefined
            ) {
              that.userList.splice(i, 1);
            }
          }
        }
      });
    },
    //资产下拉框
    getAssetNames() {
      var that = this;
      let data = {
        projectid: this.$store.state.projectid,
      };
      getAssetName(data, this.tenantkey_A, this.tenantid_A, this.userName).then(
        (res) => {
          if (res.code == 1001) {
            that.assetList = res.data.map((item) => {
              return {
                beaconid: `${item.beaconid}`,
                value: `${item.beaconid}`,
                name: `${item.name}`,
              };
            });
            for (let i = that.assetList.length - 1; i > -1; i--) {
              if (
                that.assetList[i].beaconid == "" ||
                that.assetList[i].beaconid == null ||
                that.assetList[i].beaconid == undefined
              ) {
                that.assetList.splice(i, 1);
              }
            }
          }
        }
      );
    },
    // 获取车辆下拉框
    getTboxSnIds() {
      var that = this;
      let data = {
        projectid: this.$store.state.projectid,
      };
      getTboxSnId(data, this.tenantkey_A, this.tenantid_A, this.userName).then(
        (res) => {
          if (res.code == 1001) {
            that.tboxList = res.data
              .filter((item) => {
                return item.maplabel;
              })
              .map((item) => {
                return {
                  value: `${item.maplabel}`,
                  maplabel: `${item.maplabel}`,
                  sn: `${item.sn}`,
                };
              });
          }
        }
      );
    },
    //获取楼栋下所有的楼层信息
    getBuildGroundListsAll(groundVals, buildid) {
      var that = this;
      this.resetTimeFilter();
      let data = {
        projectid: this.intoProjectid,
        buildid: buildid,
      };
      getBuildGroundList(
        data,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        var found = res.data.list.find(function (item) {
          return item.ground == groundVals;
        });
        that.groundid = found.id;
        that.wsuri = host.ws + "map/" + that.groundid;
        that.initWebsocket();

        that.getGroundDevNums(that.groundid);
        if (that.timer) {
          clearInterval(that.timer);
          that.timer = null;
        }
        if (that.groundShow) {
          that.timer = setInterval(() => {
            that.getGroundDevNums(that.groundid);
          }, 5000);
        }
        if (that.intoProjectType == 1) {
          //正向项目
          that.getDevGpsLocation3D(that.groundid, found.ground);
        } else if (that.intoProjectType == 2) {
          //反向项目
          that.getBeaconGpss3D(that.groundid, found.ground);
        }
        that.loadIndoorFences();
      });
    },

    // 关闭旧连接：先摘掉回调，避免旧连接的 onclose 反过来影响新连接
    closeOldWebsocket() {
      const old = this.websock;
      if (!old) return;
      old.onmessage = null;
      old.onclose = null;
      old.onerror = null;
      try {
        old.close();
      } catch (err) {
        // 已关闭的连接忽略
      }
      this.websock = null;
    },
    //websock
    initWebsocket() {
      if (typeof WebSocket === "undefined") {
        alert("您的浏览器不支持WebSocket");
        return false;
      }
      // 重复进入时先断开旧连接，避免多条连接同时接收推送
      this.closeOldWebsocket();
      this.websock = new WebSocket(this.wsuri);
      this.websock.onopen = this.websocketopen;
      this.websock.onmessage = this.websocketonmessage;
      this.websock.onerror = this.websocketerror;
      this.websock.onclose = this.close;
    },
    initWebsocketOne() {
      if (typeof WebSocket === "undefined") {
        alert("您的浏览器不支持WebSocket");
        return false;
      }
      this.closeOldWebsocket();
      this.websock = new WebSocket(this.wsuri);
      this.websock.onopen = this.websocketopenOne;
      this.websock.onmessage = this.websocketonmessage;
      this.websock.onerror = this.websocketerror;
      this.websock.onclose = this.close;
    },
    websocketopenOne(e) {
      //打开
      console.log("室内单人定位WebSocket连接成功");
      // this.websocketSend(this.userName);
    },
    websocketopen(e) {
      //打开
      console.log("室内定位WebSocket连接成功");
      // this.websocketSend(this.userName);
    },
    //数据接收
    websocketonmessage(res) {
      // groundid
      var that = this;
      if (res.data != "连接成功") {
        // 兼容三种推送格式：{ devGps: [...] } 包装、数组、单个对象
        var datas = JSON.parse(res.data);
        let data = [];
        if (Array.isArray(datas)) {
          data = datas;
        } else if (datas && Array.isArray(datas.devGps)) {
          data = datas.devGps;
        } else if (datas) {
          data.push(datas);
        }
        let isEqual;
        if (data.length > 1) {
          isEqual = data.every((i) => i.deveui === data[0].deveui);
        } else {
          isEqual = false;
        }
        // 判断是不是UWB定位：数组中的deveui都相同
        if (isEqual) {
          let newData = [
            {
              type:
                data[0].devtype == 3
                  ? "asset"
                  : data[0].devtype == 4
                  ? "tbox"
                  : "person",
              deveui: data[0].deveui,
              pathData: [],
              info: data[0],
            },
          ];
          data.forEach((item) => {
            newData[0].pathData.push({ x: item.x, y: item.y });
          });
          that.handlePushData(newData);
        } else {
          for (let i = 0; i < data.length; i++) {
            if (data[i].deveui) {
              // 与上面的更新分支保持一致：按当前页面模式清理旧标记
              if (that.mapTypes) {
                // that.delFeature(data[i]);
              } else {
                that.delIcon(data[i]);
              }
              if (data[i].status != 2) {
                if (that.showAllGround === false) {
                  if (that.groundid != data[i].groundid) {
                    setTimeout(() => {
                      switch (data[i].devtype) {
                        case 1:
                          that.searchInfo(data[i].deveui);
                          break;
                        case 2:
                          that.searchInfo(data[i].deveui);
                          break;
                        case 3:
                          that.searchInfo("", data[i].deveui);
                          break;
                        case 4:
                          that.searchInfo("", "", data[i].deveui);
                          break;
                        default:
                          break;
                      }
                    }, 1000);
                    return;
                  }
                }
                const type = deviceTypeKey(data[i].devtype);
                // 以当前页面模式为准：推送的 maptype 可能与当前显示模式不一致，
                // 否则在 3D 页面会走到 2D 的更新分支，导致位置看起来不动
                if (that.mapTypes) {
                  that.addOrUpdateFeature(type, data[i]);
                  that.applyFilter();
                } else {
                  that.groundListCopy.forEach((item) => {
                    if (item.ground == data[i].ground) {
                      data[i].newground = item.newground;
                    }
                  });
                  if (type === "asset") {
                    that.addAsset(data[i].ground, data[i]);
                  } else if (type === "tbox") {
                    that.addTBox(data[i].ground, data[i]);
                  } else {
                    that.addMarker(data[i].ground, data[i]);
                  }
                  that.applyFilter();
                }
              }
            }
          }
        }
      }
    },
    close(e) {
      console.log("室内WebSocket关闭");
      // 连接已由服务端/浏览器关闭，这里不能再调 this.websock.close()：
      // 页面会多次 initWebsocket()，旧连接的 onclose 一旦触发就会把新连接关掉
      const target = e && e.target;
      if (target && target === this.websock) {
        this.websock = null;
      }
    },
    websocketerror(err) {
      console.log("室内WebSocket连接失败");
      console.log(err);
    },

    websocketSend(data) {
      this.websock.send(data);
    },
    updateSize() {
      if (this.map) {
        this.map.updateSize();
      }
    },
  },
  mounted() {
    clearInterval(this.timeOut);
    this.timeOut = null;
  },
  beforeMount() {
    this.buildingId = Number(this.$route.query.id);
    this.warningBuildingId = Number(this.$route.query.buildid);
    this.warningGround = Number(this.$route.query.ground);
    this.homeGround = Number(this.$route.query.homeground);
    this.getBuildingByProjectids();
    this.getMemberNames();
    this.getAssetNames();
    this.getTboxSnIds();
    if (this.$route.query.deveui) {
      if (this.$route.query.sostype == "true") {
        this.sostype = true;
      } else {
        this.sostype = false;
      }
      setTimeout(() => {
        this.searchInfo(this.$route.query.deveui);
      }, 1000);
    } else if (this.$route.query.assetDeveui) {
      if (this.$route.query.sostype == "true") {
        this.sostype = true;
      } else {
        this.sostype = false;
      }
      setTimeout(() => {
        this.searchInfo("", this.$route.query.assetDeveui);
      }, 1000);
    } else if (this.$route.query.tboxDeveui) {
      if (this.$route.query.sostype == "true") {
        this.sostype = true;
      } else {
        this.sostype = false;
      }
      setTimeout(() => {
        this.searchInfo("", "", this.$route.query.tboxDeveui);
      }, 1000);
    } else {
      if (this.$route.query.warning == "true") {
        // 告警信息跳转（聚集告警等）：无单设备号，定位数据在 store.sosData 中。
        // 与室外定位页一致，交给 searchInfo 按告警楼栋/楼层加载点位；
        // 延时等待 getBuildingByProjectids 把楼栋列表拉回来
        this.sostype = this.$route.query.sostype == "true";
        setTimeout(() => {
          this.searchInfo();
        }, 1000);
      } else if (this.$route.query.sostype == "true") {
        this.sostype = true;
        setTimeout(() => {
          this.searchInfo("", "", "", 1);
        }, 100);
      } else {
        this.sostype = false;
      }
    }
  },
  beforeUnmount() {
    clearInterval(this.timeOut);
    this.timeOut = null;
    this.clearIndoorFences2d();
    this.clearIndoorFences3d();
    if (this.map) {
      this.map.setTarget("sss");
      this.map = null;
    }
    this.map3dLoadToken += 1;
    this.glbFloorToken++;
    this.destroyMap3d();
  },

  unmounted() {
    this.closeOldWebsocket();
    clearInterval(this.timer);
    clearInterval(this.dataTimer);
    this.timer = null;
    this.dataTimer = null;
  },
  computed: {
    show1() {
      return this.$store.state.show;
    },
    filteredBuildings() {
      const list = Array.isArray(this.buildings) ? this.buildings : [];
      const kw = this.buildingKeyword.trim().toLowerCase();
      if (!kw) return list;
      return list.filter((b) =>
        String(b.building || "").toLowerCase().includes(kw)
      );
    },
  },
  watch: {
    show1(val) {
      setTimeout(() => {
        this.updateSize();
      }, 200);
    },
    "$i18n.locale"() {
      this.i8n = this.$store.state.i18n;
    },
    //路由参数变化
    $route: {
      handler(to, from) {
        if (to.query != from.query) {
          this.buildingId = Number(this.$route.query.id);
          this.getBuildingByProjectids();
          this.getMemberNames();
          this.getAssetNames();
          if (this.$route.query.deveui) {
            if (this.$route.query.sostype == "true") {
              this.sostype = true;
            } else {
              this.sostype = false;
            }
            setTimeout(() => {
              this.searchInfo(this.$route.query.deveui);
            }, 100);
          } else if (this.$route.query.assetDeveui) {
            this.searchInfo("", this.$route.query.assetDeveui);
          } else if (this.$route.query.tboxDeveui) {
            this.searchInfo("", "", this.$route.query.tboxDeveui);
          } else {
            if (this.$route.query.sostype == "true") {
              this.sostype = true;
              setTimeout(() => {
                this.searchInfo("", "", "", 1);
              }, 100);
            } else {
              this.sostype = false;
            }
          }
        }
      },
      deep: true,
    },
  },
};
</script>

<style scoped>
.Info_dialog :deep(.el-dialog) {
  border-radius: 20px !important;
  background: rgba(0, 0, 0, 0.5);
}
.Info_dialog :deep(.el-dialog__body) {
  color: white !important;
}
.container {
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}

.left-top {
  flex: 1 1 40%; /* 左上部分图片宽度为40% */
}

.right-top {
  flex: 1 1 58%; /* 右上部分宽度为60% */
  display: flex;
  flex-direction: column;
  margin-left: 2%;
}

.bottom {
  flex-basis: 100%;
  display: flex;
  flex-direction: column;
}

.container li {
  text-align: left; /* 确保每个 li 左对齐 */
  list-style: none; /* 去掉 li 前面的默认样式 */
  padding: 0 !important;
  margin: 0 !important;
}

.goDev a {
  text-decoration: null;
  color: #409eff; /* 链接颜色 */
}
.bracelet_title {
  text-align: left;
}
.bracelet_dev {
  display: flex;
  justify-content: space-between;
}
.bracelet_dev span {
  margin: 0;
  padding: 0;
}
.selectGround :deep(.el-scrollbar__wrap) {
  overflow-x: hidden !important;
}
.selectGround {
  position: relative;
  z-index: 1002;
  align-self: flex-start;
  flex-shrink: 0;
  pointer-events: none;
}
.selectGround label,
.selectGround .fm-layer-list > div {
  pointer-events: auto;
}
.selectBuild {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 1001;
  margin: 0;
}
.selectBuild3d {
  top: 20px;
  right: 120px;
}
.selectBuild .building-chip {
  display: block;
  width: auto;
  min-width: 180px;
  max-width: 300px;
}
.selectBuild .building-chip :deep(.el-select__wrapper) {
  min-height: 42px;
  padding: 0 12px;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.14);
  transition: box-shadow 0.2s;
}
.selectBuild .building-chip :deep(.el-select__wrapper:hover),
.selectBuild .building-chip :deep(.el-select__wrapper.is-focused) {
  box-shadow: 0 0 0 1px #2f7bff, 0 4px 14px rgba(47, 123, 255, 0.2);
}
.selectBuild .building-chip :deep(.el-select__prefix) {
  margin-right: 8px;
}
.selectBuild .building-chip-icon {
  font-size: 18px;
  color: #2f7bff;
}
.selectBuild .building-chip :deep(.el-select__selected-item),
.selectBuild .building-chip :deep(.el-select__placeholder) {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}
.home {
  height: 100%;
}

.menu_header {
  position: relative;
}
.asi {
  position: absolute;
  top: 70px;
  width: 99%;
}
.el-aside {
  margin-top: 50px;
  width: auto !important;
}
li {
  list-style: none;
  cursor: pointer;
}
.content::-webkit-scrollbar {
  display: none !important;
}
.mapConent {
  display: flex;
  justify-content: flex-start;
  height: 100%;
  width: 100%;
  max-width: 100%;
  margin: 0 !important;
  background-color: #0e2232;
}

.addclass :deep(span) {
  color: #409eff;
  transition: all 0.3s;
}

.query,
.reset {
  padding: 8px 12px !important;
}

.demo-form-inline :deep(.el-form-item .el-form-item__label) {
  padding: 0;
  line-height: 34px;
}

.demo-form-inline :deep(.el-form-item .el-form-item__content) {
  line-height: 34px;
}
.demo-form-inline :deep(.el-form-item .el-input__inner) {
  height: 34px !important;
  line-height: 34px !important;
  cursor: text !important;
}
.demo-form-inline :deep(.el-form-item .el-input__icon) {
  height: 34px;
  line-height: 34px;
}
.demo-form-inline :deep(.el-form-item .el-range-separator) {
  height: 34px;
  line-height: 34px;
}

#popups {
  display: block;
}

.divider {
  margin: 5px 0 !important;
}

#popup-contents li {
  list-style: none;
  text-align: left;
  cursor: default;
}
#popup-contents .goDev {
  cursor: pointer;
}

#popup-contents li:first-of-type {
  margin-top: 10px;
}

#popup-contents li:last-of-type {
  margin-bottom: 5px;
}

a {
  text-decoration: none;
}

.statistics {
  margin-left: 0% !important;
  margin-right: 0 !important;
  overflow-x: hidden;
  justify-content: flex-start;
  text-align: left;
  width: fit-content !important;
  max-width: calc(100% - 48px);
  flex-shrink: 0;
}

.statistics-charts {
  display: flex;
  flex-wrap: wrap;
  width: auto;
  flex-shrink: 0;
}

.statistics-table-wrap {
  width: auto;
  flex-shrink: 0;
}

.statistics > * {
  margin-left: 0 !important;
  margin-right: 0 !important;
  flex-shrink: 0;
}

.statistics :deep(.el-table) {
  width: 320px !important;
  max-width: 320px !important;
  margin: 0 !important;
}

.statistics :deep(.el-table__body-wrapper),
.statistics :deep(.el-table__header-wrapper),
.statistics :deep(.el-table__footer-wrapper) {
  width: 100% !important;
}

.statistics :deep(.el-table tr) {
  background-color: #f5f7fa !important;
}

.statistics :deep(.cell-blue) {
  background: #bed7f0 !important;
}
.statistics3d {
  margin-right: 4%;
  top: 20px;
  display: flex;
  background-color: #fff;
  border-radius: 6px;
  box-shadow: 1px 1px 3px 1px #b5c6dd;
  position: absolute;
  right: 0%;
  z-index: 1000;
  align-items: center;
  justify-content: flex-start;
  text-align: left;
  margin-left: 0 !important;
  overflow-x: hidden;
  width: fit-content !important;
  max-width: calc(100% - 48px);
  flex-shrink: 0;
}
.statistics3d > * {
  margin-left: 0 !important;
  margin-right: 0 !important;
  flex-shrink: 0;
}
.statistics3d :deep(.el-table) {
  width: 320px !important;
  max-width: 320px !important;
  margin: 0 !important;
}
.statistics3d :deep(.el-table__body-wrapper),
.statistics3d :deep(.el-table__header-wrapper),
.statistics3d :deep(.el-table__footer-wrapper) {
  width: 100% !important;
}
.statistics3d :deep(.el-table td) {
  padding: 10px 0 !important;
}
.buildings-item li {
  background-color: #fff;
  border-bottom: 1px #efefef solid;
}
.buildings-item:hover li {
  background-color: #f2f2f2;
}
.el-form-item .el-button {
  margin-left: 4px !important;
}
.ground li {
  font-size: 16px;
  padding: 5px 12px !important;
  background-color: #fff;
  border-bottom: 1px #efefef solid;
}
.ground:hover li {
  background-color: #f2f2f2;
}
.containers {
  display: block;
  position: relative;
  width: 100%;
  height: 100%;
  margin: 0 !important;
}
.fullscreen_containers {
  display: flex;
  position: relative;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  margin: 0 !important;
}

.fullscreen_containers .mapConent .allmap,
.fullscreen_containers .mapConentD .fengMap {
  width: 80vw !important;
  height: 80vh !important;
}
.allmap.has-glb :deep(.ol-viewport) { visibility: hidden; }
.allmap,
.fengMap {
  position: relative;
  z-index: 1;
  margin: 0 !important;
}
.fullscreen {
  background-color: #fff !important;
}

.mapConentD {
  display: block;
  height: 100%;
  width: 100%;
  max-width: 100%;
  margin: 0 !important;
  position: relative;
  background-color: #0e2232;
}

#fengMap,
.mapConentD #fengMap,
.mapConentD .fengMap {
  width: 100% !important;
  height: 100% !important;
  max-width: 100% !important;
  /* 与蜂鸟默认一致用 flex，勿改 block，否则 WebGL 易黑屏 */
  display: flex !important;
  position: relative !important;
  z-index: 11;
  margin: 0 !important;
  left: 0 !important;
  top: 0 !important;
  box-sizing: border-box !important;
}

/* 只清 margin，不改 canvas 的 position/left/top，避免破坏蜂鸟渲染 */
.mapConentD #fengMap canvas,
#fengMap canvas {
  margin: 0 !important;
}

/* 蜂鸟楼层控件：避免被 canvas / 全局 margin:0 auto 挤掉或盖住 */
.mapConentD #fengMap .fm-control-groups,
.mapConentD .fm-control-groups {
  position: absolute !important;
  z-index: 30 !important;
  margin: 0 !important;
  pointer-events: auto !important;
}
.scrollbar {
  max-height: 250px;
}
.el-table {
  height: auto !important;
}
.imags_ul {
  position: fixed;
  bottom: 100px;
  right: 20px;
  z-index: 1100;
  pointer-events: auto;
}
.indoor-map-tip {
  position: absolute;
  left: 8px;
  bottom: 8px;
  top: auto;
  margin: 0;
  padding: 0;
  text-align: left;
  color: #fff;
  z-index: 1002;
  pointer-events: none;
  font-size: 13px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
  white-space: nowrap;
}
.imags_ul li {
  margin-top: 20px;
}
.imags_ul-trigger {
  display: block;
  line-height: 0;
  cursor: pointer;
}
.location-indoor {
  text-align: left !important;
}
.inputContent {
  margin: 0 0 12px !important;
  width: auto;
  max-width: 100%;
  box-sizing: border-box;
  justify-content: flex-start !important;
  align-items: center;
  gap: 8px 16px;
  text-align: left !important;
}
.inputContent .demo-form-inline {
  justify-content: flex-start !important;
  align-items: center;
  gap: 8px 16px;
  margin-left: 0 !important;
  margin-right: 0 !important;
  text-align: left !important;
  width: auto !important;
  max-width: 100%;
}
.inputContent .demo-form-inline > .el-form-item {
  margin-left: 0 !important;
  margin-right: 0 !important;
  margin-bottom: 0 !important;
}
.inputContent.page-panel:empty {
  display: none !important;
}
.show_echarts {
  border: 2px solid #f2f2f2;
  cursor: pointer;
  height: 50px;
  width: 25px;
  text-align: center;
  line-height: 50px;
  margin: 0 !important;
  flex-shrink: 0;
}
.float_box {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 999;
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 290px;
  max-height: calc(100% - 24px);
  margin: 0 !important;
  padding: 12px 14px;
  box-sizing: border-box;
  overflow-y: auto;
  color: #e5edf7;
  background: rgba(12, 26, 46, 0.86);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(96, 165, 250, 0.22);
  border-radius: 12px;
  box-shadow: 0 10px 28px rgba(2, 8, 23, 0.35);
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.4) transparent;
}
.fb-section {
  margin: 0 !important;
}
.fb-title {
  position: relative;
  margin: 0 0 10px !important;
  padding-left: 10px;
  font-size: 13px;
  font-weight: 600;
  line-height: 18px;
  color: #fff;
  text-align: left;
}
.fb-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 3px;
  bottom: 3px;
  width: 3px;
  border-radius: 2px;
  background: linear-gradient(180deg, #38bdf8, #409eff);
}
.all_num_box {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin: 0 !important;
}
.all_num {
  margin: 0 !important;
  padding: 8px 0;
  text-align: center;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 8px;
}
.all_num p {
  margin: 0 !important;
}
.all_num .all_num-value {
  font-size: 20px;
  font-weight: 700;
  line-height: 26px;
  color: #5ec8ff;
  font-variant-numeric: tabular-nums;
}
.all_num .all_num-label {
  margin-top: 2px !important;
  font-size: 12px;
  font-weight: 400;
  line-height: 16px;
  color: rgba(226, 232, 240, 0.72);
}
.rloe_data,
.department_data,
.sosDatas_data {
  width: 100%;
  margin: 0 !important;
}
.rloe_data :deep(.label-column),
.department_data :deep(.label-column) {
  font-size: 12px;
  color: rgba(226, 232, 240, 0.85);
}
.rloe_data :deep(.capsule-container),
.department_data :deep(.capsule-container) {
  padding-right: 18px;
  box-sizing: border-box;
}
.rloe_data :deep(.capsule-item-column),
.department_data :deep(.capsule-item-column),
.rloe_data :deep(.capsule-item-column .capsule-item-value),
.department_data :deep(.capsule-item-column .capsule-item-value) {
  margin: 0;
}
.rloe_data :deep(.capsule-item-value),
.department_data :deep(.capsule-item-value) {
  font-size: 12px;
  color: #fff;
}
.rloe_data :deep(.capsule-container .unit-label),
.department_data :deep(.capsule-container .unit-label) {
  margin: 0 !important;
  color: rgba(148, 163, 184, 0.8);
  font-size: 11px;
}
.rloe_data :deep(.capsule-container .unit-label div),
.department_data :deep(.capsule-container .unit-label div) {
  margin: 0 !important;
  padding: 0 !important;
}
.sosDatas_data {
  height: 180px;
}
.statistics_img {
  width: 32px;
  height: 32px;
  background-color: #409eff;
  border-radius: 25%;
}
.pan_box {
  margin-left: 4%;
}
.pan_box :deep(.el-tabs__header) {
  border: 0px !important;
}
.pan_box :deep(.el-tabs__nav) {
  border: 0px !important;
}
.pan_box :deep(.el-tabs__nav .is-active) {
  color: white;
  background-color: gray;
  opacity: 0.7;
}
.pan_box :deep(.el-tabs__item) {
  border: 0px !important;
  color: white;
  opacity: 0.7;
}
.data_table {
  background: transparent !important;
  border: 0px !important;
}
.data_table::before {
  height: 0 !important;
}
.data_table :deep(.has-gutter tr th) {
  background: transparent !important;
}
.data_table :deep(tr) {
  background: transparent !important;
  color: white;
  opacity: 0.7;
}
.data_table :deep(tr td),
.data_table :deep(tr th) {
  border: 0px !important;
  padding: 5px 0;
}
.data_table :deep(.el-table__body tr:hover > td) {
  background: transparent !important;
}

/* 右下角“过滤器”面板 */
.indoor-filter-anchor {
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 1001;
}
/* 3D 地图铺到右侧图标列下方，需让出图标列宽度 */
.indoor-filter-anchor.is-3d {
  bottom: 10%;
  right: 76px;
}
.indoor-filter-panel {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  width: 272px;
  padding: 12px 14px 14px;
  margin: 0 !important;
  box-sizing: border-box;
  background: rgba(255, 255, 255, 0.97);
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.18);
  text-align: left;
}
.indoor-filter-title {
  margin: 0 0 2px !important;
  padding-bottom: 8px;
  border-bottom: 1px solid #f1f5f9;
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  line-height: 20px;
}
.indoor-filter-label {
  margin: 2px 0 0 !important;
  font-size: 12px;
  color: #6b7280;
  line-height: 18px;
}
.indoor-filter-options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin: 0 !important;
}
.indoor-filter-options :deep(.el-checkbox) {
  height: 30px !important;
  margin: 0 !important;
  padding: 0 8px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  transition: border-color 0.2s, background-color 0.2s;
}
.indoor-filter-options :deep(.el-checkbox:hover) {
  border-color: #93c5fd;
}
.indoor-filter-options :deep(.el-checkbox.is-checked) {
  border-color: #409eff;
  background: #ecf5ff;
}
.indoor-filter-options :deep(.el-checkbox__label) {
  padding-left: 6px;
  font-size: 13px;
  line-height: 1;
  color: #374151;
}
.indoor-filter-options :deep(.el-checkbox.is-checked .el-checkbox__label) {
  color: #409eff;
  font-weight: 600;
}

/* “查看详情”楼层统计面板 */
.statistics.ground-stats {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 1000;
  display: flex;
  align-items: stretch;
  gap: 0;
  margin: 0 !important;
  padding: 0;
  max-width: calc(100% - 24px);
  max-height: calc(100% - 24px);
  overflow: hidden;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.18);
}
/* 3D 楼层控件由地图引擎绘制在地图内右侧，需让开 */
.statistics.statistics3d.ground-stats {
  top: 20px;
  right: 120px;
}
.selectBuild ~ .statistics.ground-stats {
  top: 66px;
  max-height: calc(100% - 78px);
}
.selectBuild3d ~ .statistics.statistics3d.ground-stats {
  top: 74px;
}
.ground-stats .statistics-charts {
  display: grid;
  grid-template-columns: repeat(2, 300px);
  grid-auto-rows: 250px;
  gap: 0;
  padding: 8px;
  border-right: 1px solid #f1f5f9;
  overflow-y: auto;
}
.ground-stats .ground-chart {
  width: 300px;
  height: 250px;
  margin: 0 !important;
}
.ground-stats .show_echarts.ground-stats-toggle {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 30px;
  height: auto;
  line-height: 1;
  padding: 10px 0;
  margin: 0 !important;
  border: 0;
  border-right: 1px solid #f1f5f9;
  background: #f8fafc;
  color: #409eff;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.2s;
}
.ground-stats .ground-stats-toggle:hover {
  background: #ecf5ff;
}
.ground-stats .ground-stats-toggle.is-disabled {
  color: #c0c4cc;
  cursor: not-allowed;
  background: #f8fafc;
}
.ground-stats-toggle-icon {
  font-size: 18px;
  font-weight: 600;
}
.ground-stats-toggle-text {
  writing-mode: vertical-rl;
  letter-spacing: 2px;
  font-size: 12px;
}
.ground-stats .statistics-table-wrap {
  display: flex;
  flex-direction: column;
  width: 340px;
  padding: 12px 14px 14px;
  box-sizing: border-box;
}
.ground-stats-head {
  margin: 0 0 10px !important;
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  line-height: 20px;
  text-align: left;
}
.ground-stats :deep(.el-table.ground-stats-table) {
  width: 100% !important;
  max-width: none !important;
  margin: 0 !important;
}
.ground-stats :deep(.ground-stats-table tr) {
  background-color: #fff !important;
}
.ground-stats :deep(.ground-stats-table .el-table__footer-wrapper td) {
  background: #f8fafc !important;
  font-weight: 600;
  color: #1f2937;
}
.ground-stats :deep(.ground-stats-table td.cell-blue) {
  background: #ecf5ff !important;
  color: #409eff;
  font-weight: 600;
}
</style>
