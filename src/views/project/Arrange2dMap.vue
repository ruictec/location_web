<template>
  <div style="height: 100%">
    <div class="content">
      <el-container>
        <el-main>
          <!-- 布置 -->
          <el-dialog
            v-model="arrange"
            class="arrangeDialog"
            :close-on-click-modal="false"
            :show-close="false"
            :fullscreen="true"
            width="100%"
            :close-on-press-escape="false"
            append-to-body
            @opened="handleArrangeDialogOpened"
            @close="unobserveMapResize"
          >
            <div class="arrange-dialog-inner">
              <div class="searchArrange">
                <el-form
                  class="demo-form-inline"
                  style="display: flex; white-space: nowrap"
                >
                  <el-button
                    type="primary"
                    @click="arrangcancel()"
                    style="width: 90px; height: 30px; text-align: left"
                    size="small"
                   
                    ><i class="el-icon-arrow-left"></i>{{ $t("login.return") }}</el-button>
                  <el-form-item
                    :label="$t('floormanagement.device')"
                    style="display: flex"
                  >
                    <el-input
                      v-model="searchDeveui"
                      :placeholder="$t('floormanagement.devicenumber')"
                    ></el-input>
                  </el-form-item>
                  <el-form-item
                    :label="$t('floormanagement.Devicealias')"
                    style="display: flex"
                  >
                    <el-input
                      v-model="searchAlias"
                      :placeholder="$t('floormanagement.devicealias')"
                    ></el-input>
                  </el-form-item>
                  <el-form-item
                    :label="$t('floormanagement.status')"
                    style="display: flex"
                  >
                    <el-select
                      v-model="searchInuse"
                      filterable
                      :placeholder="$t('floormanagement.usagestatus')"
                    >
                      <el-option
                        v-for="item in inuseType"
                        :key="item.index"
                        :label="item.value"
                        :value="item.index"
                      ></el-option>
                    </el-select>
                  </el-form-item>
                  <el-form-item style="margin-left: 0">
                    <el-button
                      type="primary"
                      @click="searchArranges()"
                      class="query"
                      >{{ $t("floormanagement.search") }}</el-button>
                    <el-button
                      type="primary"
                      @click="clearArranges()"
                      class="reset"
                      >{{ $t("floormanagement.reset") }}</el-button>

                    <el-button
                      type="primary"
                      class="reset"
                      @click="editTranche('position')"
                      >{{ $t("floormanagement.Positioningarea") }}</el-button>

                    <el-button
                      type="primary"
                      class="reset"
                      v-if="
                        (contrForPrionum == 3 ||
                          contrForPrionum == 4 ||
                          contrForPrionum == 5) &&
                        !sub &&
                        intoProjectType == 1
                      "
                      @click="setSub()"
                      >{{ $t("floormanagement.Addconnectionpoint") }}</el-button>
                    <el-button
                      type="primary"
                      class="reset"
                      v-if="
                        (contrForPrionum == 3 ||
                          contrForPrionum == 4 ||
                          contrForPrionum == 5) &&
                        sub &&
                        intoProjectType == 1
                      "
                      @click="closeSub()"
                      >{{ $t("floormanagement.Endsetting") }}</el-button>
                    <el-button
                      type="primary"
                      @click="showLines()"
                      class="query"
                      v-if="!isShowLines && intoProjectType == 1"
                      >{{ $t("floormanagement.showConnectPoint") }}</el-button>
                    <el-button
                      type="primary"
                      @click="showLines()"
                      class="query"
                      v-if="isShowLines && intoProjectType == 1"
                      >{{ $t("floormanagement.hideConnectPoint") }}</el-button>
                    <el-button
                      type="primary"
                      @click="removeGroundDevs()"
                      class="query"
                      >{{ $t("floormanagement.RemoveGroundDev") }}</el-button>
                    <el-button
                      type="primary"
                      class="reset"
                      v-if="
                        (contrForPrionum == 3 ||
                          contrForPrionum == 4 ||
                          contrForPrionum == 5) &&
                        intoProjectType == 1
                      "
                      @click="setAdj()"
                      >{{ $t("floormanagement.Setadjacency") }}</el-button>
                    <el-tooltip
                      class="item"
                      effect="light"
                      placement="right-start"
                      style="
                        position: absolute;
                        font-size: 130%;
                        top: 50%;
                        transform: translateY(-50%);
                        margin-left: 5px;
                      "
                    >
                      <template #content><div>
                        <p>
                          {{ $t("floormanagement.title") }}<br />
                          {{ $t("floormanagement.title1") }}<br />
                          {{ $t("floormanagement.title2") }}<br />
                          {{ $t("floormanagement.title3") }}<br />
                          {{ $t("floormanagement.title4") }}
                        </p>
                      </div></template>
                      <i class="el-icon-question" />
                    </el-tooltip>
                  </el-form-item>
                </el-form>
              </div>

              <div class="arrange-map-row">
                <div class="mapContent" ref="mapContent">
                  <div class="arrange-map-wrap">
                    <div id="arrange2d-allmap" ref="map" class="allmap"></div>
                    <p class="arrange-map-tip">
                      {{ $t("floormanagement.arrangement1") }}
                      <a href="javascript:;" @click="vedio = true">{{
                        $t("floormanagement.Watchdemo")
                      }}</a>
                    </p>
                  </div>

                  <!-- 右键显示内容的 -->
                  <div id="polygonMenu" ref="polygonMenu" class="contextmenu map-ctx-menu">
                    <div class="map-ctx-head">
                      <span class="map-ctx-title">{{ $t("floormanagement.Near") }}</span>
                      <a href="#" id="polygonMenu-closer" class="ol-popup-closer map-ctx-close">×</a>
                    </div>
                    <ul class="map-ctx-list" @click="closeCtxMenus">
                      <li>
                        <button type="button" id="editNear" class="map-ctx-item is-danger">{{
                          $t("floormanagement.Deleteadjacency")
                        }}</button>
                      </li>
                      <li>
                        <button type="button" id="delPolygon" class="map-ctx-item is-danger">{{
                          $t("floormanagement.delete")
                        }}</button>
                      </li>
                    </ul>
                  </div>
                  <div
                    id="contextmenu_container"
                    ref="contextmenu_container"
                    class="contextmenu map-ctx-menu"
                  >
                    <div class="map-ctx-head">
                      <span class="map-ctx-title" :title="menuTitle">{{ menuTitle }}</span>
                      <a href="#" id="popup-closer" class="ol-popup-closer map-ctx-close">×</a>
                    </div>
                    <ul class="map-ctx-list" @click="closeCtxMenus">
                      <li>
                        <button type="button" id="edit" class="map-ctx-item">{{
                          $t("floormanagement.edit")
                        }}</button>
                      </li>
                      <li v-show="!showOther">
                        <button type="button" id="setArea" class="map-ctx-item">{{
                          $t("floormanagement.Scanningarea")
                        }}</button>
                      </li>
                      <li
                        v-show="
                          contrForPrionum == 3 ||
                          contrForPrionum == 4 ||
                          contrForPrionum == 5
                        "
                      >
                        <button type="button" id="setTranche" class="map-ctx-item">{{
                          $t("floormanagement.Setarea")
                        }}</button>
                      </li>
                      <li v-show="clock && !showOther">
                        <button type="button" id="setClock" class="map-ctx-item">{{
                          $t("floormanagement.Setascheckin")
                        }}</button>
                      </li>
                      <li v-show="caecelClock && !showOther">
                        <button type="button" id="cancelClock" class="map-ctx-item">{{
                          $t("floormanagement.Cancelclockout")
                        }}</button>
                      </li>
                      <li
                        v-show="
                          (contrForPrionum == 3 ||
                            contrForPrionum == 4 ||
                            contrForPrionum == 5) &&
                          showBeacon &&
                          intoProjectType == 1 &&
                          !showOther
                        "
                      >
                        <button type="button" id="setAdjoinBeacon" class="map-ctx-item">{{
                          $t("floormanagement.Setadjacentbeacon")
                        }}</button>
                      </li>
                      <li>
                        <button type="button" id="calculatingDistance" class="map-ctx-item">{{
                          $t("floormanagement.CalculateDistance")
                        }}</button>
                      </li>
                      <li class="map-ctx-divider"></li>
                      <li v-show="clearBeaconList && !showOther">
                        <button type="button" id="cancelNearList" class="map-ctx-item is-danger">{{
                          $t("floormanagement.Deleteadjacency")
                        }}</button>
                      </li>
                      <li>
                        <button type="button" id="del" class="map-ctx-item is-danger">{{
                          $t("floormanagement.delete")
                        }}</button>
                      </li>
                    </ul>
                  </div>
                </div>
                <!-- 表格 -->
                <div
                  class="tableContent"
                  ref="tableContent"
                  :class="{ 'is-expanded': showTable }"
                >
                  <div class="show_table">
                    <svg
                      :class="{ 'is-active': !showTable }"
                      class="hamburger"
                      viewBox="0 0 1024 1024"
                      xmlns="http://www.w3.org/2000/svg"
                      width="64"
                      height="64"
                      @click="setTable()"
                    >
                      <path
                        d="M408 442h480c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8H408c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8zm-8 204c0 4.4 3.6 8 8 8h480c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8H408c-4.4 0-8 3.6-8 8v56zm504-486H120c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8h784c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8zm0 632H120c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8h784c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8zM142.4 642.1L298.7 519a8.84 8.84 0 0 0 0-13.9L142.4 381.9c-5.8-4.6-14.4-.5-14.4 6.9v246.3a8.9 8.9 0 0 0 14.4 7z"
                      />
                    </svg>
                    <el-menu
                      class="chose_table"
                      :default-active="activeMenu"
                      :collapse="false"
                    >
                      <el-menu-item index="0" @click="menuClick('0', 1)">
                        <i class="icon beacon"></i>
                        <span>{{ $t("otherDev.beacon") }}</span>
                      </el-menu-item>

                      <el-menu-item
                        index="1"
                        v-if="aoagw"
                        @click="menuClick('1', 1)"
                      >
                        <i class="icon aoagw"></i>
                        <span>{{ $t("otherDev.aoaGateway") }}</span>
                      </el-menu-item>

                      <el-menu-item
                        index="2"
                        v-if="smoke"
                        @click="menuClick('2', 1)"
                      >
                        <i class="icon smoke"></i>
                        <span>{{ $t("otherDev.smokeSensor") }}</span>
                      </el-menu-item>

                      <el-menu-item
                        index="3"
                        v-if="alertor"
                        @click="menuClick('3', 1)"
                      >
                        <i class="icon alarm"></i>
                        <span>{{ $t("otherDev.burglarAlarm") }}</span>
                      </el-menu-item>

                      <el-menu-item
                        index="5"
                        v-if="camera"
                        @click="menuClick('5', 1)"
                      >
                        <i class="icon camera"></i>
                        <span>{{ $t("otherDev.camera") }}</span>
                      </el-menu-item>
                    </el-menu>
                  </div>
                  <div class="table_data" v-if="showTable">
                    <el-table
                      ref="multipleTable"
                      :key="'arrange2d-' + activeMenu + '-' + intoProjectType"
                      :data="arrangeData"
                      highlight-current-row
                      @current-change="selectArrange"
                      style="text-align: center"
                      max-height="660"
                      border
                      @header-click="changeBase"
                    >
                      <el-table-column
                        property="major"
                        label="Major"
                        show-overflow-tooltip
                        min-width="60"
                        align="center"
                        v-if="activeMenu == '0' && intoProjectType == 1"
                      ></el-table-column>

                      <el-table-column
                        property="minor"
                        :label="$t('beacon.minor')"
                        show-overflow-tooltip
                        min-width="60"
                        align="center"
                        v-if="activeMenu == '0' && intoProjectType == 1"
                      ></el-table-column>
                      <el-table-column
                        property="deveui"
                        :label="$t('beacon.beaconid')"
                        show-overflow-tooltip
                        align="center"
                        v-if="activeMenu == '0' && intoProjectType == 2"
                      ></el-table-column>
                      <el-table-column
                        property="deveui"
                        :label="$t('terminal.DeviceID')"
                        show-overflow-tooltip
                        align="center"
                        v-if="activeMenu != '0'"
                      ></el-table-column>
                      <el-table-column
                        property="alias"
                        :label="$t('floormanagement.Devicealias2')"
                        show-overflow-tooltip
                        align="center"
                      ></el-table-column>
                      <el-table-column
                        property="typestr"
                        :label="$t('floormanagement.DeviceType2')"
                        show-overflow-tooltip
                        align="center"
                        v-if="activeMenu == '0' && intoProjectType == 1"
                      ></el-table-column>
                      <el-table-column
                        property="devtypestr"
                        :label="$t('floormanagement.DeviceType2')"
                        show-overflow-tooltip
                        align="center"
                        v-if="activeMenu != '0'"
                      ></el-table-column>
                      <el-table-column
                        property="inusestr"
                        :label="$t('floormanagement.status1')"
                        show-overflow-tooltip
                        align="center"
                      ></el-table-column>

                      <el-table-column
                        :property="i8n == 'zh' ? 'workstatestr' : 'enworkstate'"
                        :label="$t('floormanagement.workingcondition')"
                        show-overflow-tooltip
                        align="center"
                      ></el-table-column>
                    </el-table>
                    <div class="block" style="text-align: center; width: 100%">
                      <el-pagination
                        @current-change="handleCurrentChangeArrange"
                        :current-page="currentPage2"
                        :page-size="20"
                        layout="total, prev, pager, next"
                        :total="totalArrange"
                      ></el-pagination>
                    </div>
                  </div>
                </div>
                <!-- 修改图标显示的文字 -->
                <div class="changShowButton" v-if="showOptions">
                  <el-dropdown @command="showOptionsTrue">
                    <span class="el-dropdown-link">
                    <el-button type="primary">
                      {{ showOptionName
                      }}<i class="el-icon-arrow-up el-icon--right"></i>
                    </el-button>
                    </span>
<template #dropdown><el-dropdown-menu>
                      <el-dropdown-item
                        command="1"
                        v-if="intoProjectType == 1"
                        >{{ $t("change.showAliases") }}</el-dropdown-item>
                      <el-dropdown-item
                        command="2"
                        v-if="intoProjectType == 1"
                        >{{ $t("change.showMajor16") }}</el-dropdown-item>
                      <el-dropdown-item
                        command="3"
                        v-if="intoProjectType == 1"
                        >{{ $t("change.showMajor10") }}</el-dropdown-item>
                      <el-dropdown-item command="4">{{
                        $t("change.showPosition")
                      }}</el-dropdown-item>
                    </el-dropdown-menu></template>
                  </el-dropdown>
                </div>
              </div>
            </div>

            <!-- 编辑设备信息 -->
            <el-dialog
              width="480px"
              :title="$t('floormanagement.Editdeviceinformation')"
              class="showHeadr device-dialog"
              v-model="editFeatures"
              :modal="false"
              @close="closeEdit"
            >
              <el-form
                :model="editFeatureData"
                label-width="120px"
                ref="editFeatureData"
                style="text-align: center"
              >
                <el-form-item :label="$t('floormanagement.device')">
                  <el-input
                    v-model="editFeatureData.deveui"
                    disabled
                  ></el-input>
                </el-form-item>
                <el-form-item :label="$t('floormanagement.Devicealias')">
                  <el-input v-model="editFeatureData.alias"></el-input>
                </el-form-item>
              </el-form>
              <template #footer><div class="dialog-footer">
                <el-button @click="editFeatureCancel()">{{
                  $t("change.cancle")
                }}</el-button>
                <el-button type="primary" @click="editFeaturesTrue()">{{
                  $t("change.sure")
                }}</el-button>
              </div></template>
            </el-dialog>

            <!-- 设置信标扫描区域 -->
            <el-dialog
              width="760px"
              v-model="setAreas"
              :modal="false"
              class="showHeadr setAreas device-dialog"
              @close="setAreaCancel"
            >
              <template #header><span class="el-dialog__title"
                >{{ $t("floormanagement.Setscanarea") }}
                <el-tooltip class="item" effect="light" placement="right-start">
                  <template #content><div>
                    <p>{{ $t("floormanagement.scannedarea") }}</p>
                  </div></template>
                  <i class="el-icon-question" />
                </el-tooltip>
              </span></template>
              <el-radio-group v-model="radio">
                <el-radio :label="2"
                  ><el-image
                    style="width: 100px; height: 100px"
                    :src="setAreasUrl1"
                    fit="contain"
                  ></el-image></el-radio>
                <el-radio :label="1"
                  ><el-image
                    style="width: 100px; height: 100px"
                    :src="setAreasUrl2"
                    fit="contain"
                  ></el-image></el-radio>
                <el-radio :label="8"
                  ><el-image
                    style="width: 100px; height: 100px"
                    :src="setAreasUrl4"
                    fit="contain"
                  ></el-image></el-radio>
                <el-radio :label="4"
                  ><el-image
                    style="width: 100px; height: 100px"
                    :src="setAreasUrl8"
                    fit="contain"
                  ></el-image></el-radio>

                <el-radio :label="6"
                  ><el-image
                    style="width: 100px; height: 100px"
                    :src="setAreasUrl9"
                    fit="contain"
                  ></el-image></el-radio>
                <el-radio :label="3"
                  ><el-image
                    style="width: 100px; height: 100px"
                    :src="setAreasUrl3"
                    fit="contain"
                  ></el-image></el-radio>
                <el-radio :label="9"
                  ><el-image
                    style="width: 100px; height: 100px"
                    :src="setAreasUrl6"
                    fit="contain"
                  ></el-image></el-radio>
                <el-radio :label="12"
                  ><el-image
                    style="width: 100px; height: 100px"
                    :src="setAreasUrl12"
                    fit="contain"
                  ></el-image></el-radio>

                <el-radio :label="14"
                  ><el-image
                    style="width: 100px; height: 100px"
                    :src="setAreasUrl13"
                    fit="contain"
                  ></el-image></el-radio>
                <el-radio :label="13"
                  ><el-image
                    style="width: 100px; height: 100px"
                    :src="setAreasUrl14"
                    fit="contain"
                  ></el-image></el-radio>
                <el-radio :label="7"
                  ><el-image
                    style="width: 100px; height: 100px"
                    :src="setAreasUrl11"
                    fit="contain"
                  ></el-image></el-radio>
                <el-radio :label="11"
                  ><el-image
                    style="width: 100px; height: 100px"
                    :src="setAreasUrl7"
                    fit="contain"
                  ></el-image></el-radio>
                <el-radio :label="15"
                  ><el-image
                    style="width: 100px; height: 100px"
                    :src="setAreasUrl15"
                    fit="contain"
                  ></el-image></el-radio>
              </el-radio-group>
              <template #footer><div class="dialog-footer">
                <el-button @click="setAreaCancel()">{{
                  $t("change.cancle")
                }}</el-button>
                <el-button type="primary" @click="setAreaTrue()">{{
                  $t("change.sure")
                }}</el-button>
              </div></template>
            </el-dialog>
            <!-- 编辑区域 -->
            <!-- 2D 地图鼠标右键设置区域 -->
            <el-dialog
              :title="$t('floormanagement.Setarea')"
              v-model="trancheShow"
              class="edit showHeadr device-dialog"
              width="520px"
              :modal="false"
              @close="closeTranche"
            >
              <el-form
                ref="TrancheDatas"
                label-width="130px"
                style="text-align: left; margin-left: 10px"
              >
                <el-form-item :label="$t('beacon.beaconid1')">
                  <el-input
                    v-model="TrancheDatas.beaconids"
                    disabled
                  ></el-input>
                </el-form-item>
                <el-form-item :label="$t('floormanagement.Alias')">
                  <el-input v-model="TrancheDatas.alias" disabled></el-input>
                </el-form-item>
                <el-form-item :label="$t('floormanagement.Positioningarea1')">
                  <el-select
                    v-model="TrancheDatas.tranche"
                    clearable
                    filterable
                    :placeholder="$t('terminal.choose')"
                  >
                    <el-option
                      v-for="item in setTrancheList"
                      :key="item.id"
                      :label="item.name"
                      :value="item.name"
                    ></el-option>
                  </el-select>
                </el-form-item>
              </el-form>
              <template #footer><div class="dialog-footer">
                <el-button @click="updateTrancheCancel()">{{
                  $t("change.cancle")
                }}</el-button>
                <el-button
                  type="primary"
                  @click="updateTrancheTrue()"
                  :loading="loading"
                  >{{ $t("change.sure") }}</el-button>
              </div></template>
            </el-dialog>

            <!-- 2D 地图设置相邻信标 -->
            <el-dialog
              :title="
                $t('tet.setup') + adjoinBeaconAlias + $t('tet.Adjacentbeacon')
              "
              v-model="adjoinBeaconShow"
              class="edit showHeadr setAdjoinBeacon device-dialog"
              width="560px"
              :modal="false"
              @close="closeAdjoinBeacon"
              @open="openAdjoinBeacon"
            >
              <el-form
                label-width="100px"
                style="text-align: left; margin-left: 10px"
              >
                <el-form-item
                  :label="$t('floormanagement.Adjacentbeacon')"
                  prop=""
                >
                  <el-select
                    v-model="adjoinBeacon"
                    filterable
                    multiple
                    clearable
                    style="width: 80%"
                    :placeholder="$t('terminal.choose')"
                  >
                    <el-option
                      v-for="item in adjoinBeaconDataList"
                      :key="item.id"
                      :label="item.alias"
                      :value="item.major + item.minor"
                    >
                    </el-option>
                  </el-select>

                  <el-tooltip
                    class="item"
                    effect="light"
                    placement="right-start"
                    style="
                      position: absolute;
                      font-size: 130%;
                      top: 50%;
                      transform: translateY(-50%);
                      margin-left: 5px;
                    "
                  >
                    <template #content><div>
                      <p>{{ $t("floormanagement.title5") }}</p>
                    </div></template>
                    <i class="el-icon-question" />
                  </el-tooltip>
                </el-form-item>
              </el-form>
              <template #footer><div class="dialog-footer">
                <el-button @click="updateAdjoinBeaconCancel()">{{
                  $t("change.cancle")
                }}</el-button>
                <el-button
                  type="primary"
                  @click="setAdjoinBeaconTrue()"
                  :loading="loading"
                  >{{ $t("change.sure") }}</el-button>
              </div></template>
            </el-dialog>
          </el-dialog>
          <el-dialog
            width="60%"
            class="device-dialog"
            :title="$t('floormanagement.Watchdemo')"
            v-model="vedio"
            @close="closeVedio('video')"
            align-center
          >
            <video width="100%" controls autoplay id="video">
              <source
                v-if="i8n == 'zh'"
                src="../../../static/楼层管理——布置~1.mp4"
                type="video/mp4"
              />
              <source
                v-if="i8n != 'zh'"
                src="../../../static/楼层管理——布置En.mp4"
                type="video/mp4"
              />
            </video>
          </el-dialog>
          <el-dialog
            width="60%"
            class="device-dialog"
            :title="$t('floormanagement.Watchdemo')"
            v-model="vedio2"
            @close="closeVedio('video2')"
            align-center
          >
            <video width="100%" controls autoplay id="video2">
              <source src="../../../static/3D~1.mp4" type="video/mp4" />
            </video>
          </el-dialog>

          <!-- 设置定位区域 -->
          <el-dialog
            v-model="addTranchePosition"
            class="edit device-dialog"
            width="640px"
            :close-on-click-modal="false"
            :close-on-press-escape="false"
            :append-to-body="true"
            @close="addTrancheRowCancelPosition"
          >
            <template #header><div class="dialog-title">
              <span class="title-text el-dialog__title"
                >{{ $t("floormanagement.Positioningarea") }}
                <el-tooltip
                  class="item"
                  effect="light"
                  placement="right-start"
                  style=""
                >
                  <template #content><div>
                    <p>
                      {{ $t("floormanagement.title6") }}
                    </p>
                  </div></template>
                  <i class="el-icon-question" />
                </el-tooltip>
              </span>
            </div></template>

            <el-radio-group size="small">
              <el-button
                type="primary"
                class="add"
                style="float: left"
                @click="addTrancheRowPosition"
                >{{ $t("floormanagement.add") }}</el-button>
            </el-radio-group>

            <el-form
              label-width="0px"
              v-for="(item, index) in positionTrancheList"
              :key="item.id"
              style="margin-top: 20px"
              class="demo-form-inline addTranche"
            >
              <el-form-item>
                <el-input
                  v-model="item.name"
                  :maxlength="i8n == 'zh' ? '12' : '30'"
                  style="width: 70%"
                  :disabled="item.id === undefined ? false : true"
                ></el-input>
                <p>
                  <el-button
                    type="primary"
                    size="small"
                    style="margin-left: 20px"
                    class="del"
                    @click="deleTrancheRowPosition(index, item.name, item.id)"
                    >{{ $t("floormanagement.delete") }}</el-button>
                </p>

                <p class="tranchSwitch">
                  <span>{{ $t("floormanagement.Regionalshake") }}</span>
                  <i-switch
                    size="large"
                    :value="item.fremove"
                    v-model="item.fremove"
                  >
                    <template #active>{{ $t("floormanagement.open") }}</template>
                    <template #inactive>{{ $t("floormanagement.close") }}</template>
                  </i-switch>
                </p>
              </el-form-item>
            </el-form>
            <el-form style="text-align: center">
              <el-form-item
                style="
                  width: 60%;
                  margin-left: 16%;
                  text-align: left;
                  margin-top: 14px;
                "
                :label="$t('floormanagement.Import')"
              >
                <el-select
                  v-model="currentProjectid.groundid"
                  clearable
                  filterable
                  @change="importTranchePosition"
                  :placeholder="$t('floormanagement.Importbuilding')"
                >
                  <el-option
                    v-for="item in projectList()"
                    :key="item.id"
                    :label="item.ground"
                    :value="item.id"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-form>
            <template #footer><div class="dialog-footer" style="margin-top: -10px">
              <el-button @click="addTrancheRowCancelPosition()">{{
                $t("change.cancle")
              }}</el-button>
              <el-button type="primary" @click="addTrancheRowTruePosition()">{{
                $t("change.sure")
              }}</el-button>
            </div></template>
          </el-dialog>

          <!-- 显示距离 -->
          <el-dialog
            width="420px"
            class="showHeadr device-dialog"
            v-model="showDistance"
            :modal="false"
          >
            <p>{{ $t("floormanagement.Xaxis") }}{{ distanceData.x }}cm</p>
            <p>{{ $t("floormanagement.Yaxis") }}{{ distanceData.y }}cm</p>
          </el-dialog>
        </el-main>
      </el-container>
    </div>
  </div>
</template>

<script>
import host from "../../host";
import { glbMapImage } from "../../utils/glbMapImage";
import basecard from "../../components/card/base-card";
import Menu from "../../components/menu/Menu";
import Project from "../../components/project/project";
import {
  getBuildGroundList,
  getDevPosList,
  getBeaconPosList,
  updateClockin,
  getTranche,
  addTranche,
  delTranche,
  updateBeaconTranche,
  updateDevListToGwClockin,
  updateDevListTranche,
  updateAnglimit,
  updateDevListToGwAnglimit,
  getBeaconid,
  addPoint,
  delPointByPointid,
  updatePoint,
  addPointNear,
  getPointAndNearList,
  delPointNearByPointid,
  updateBeaconPosOne,
  updateDevListPosOne,
  updateBeacon,
  updateNearBeacons,
  removeGroundDev,
  getDevOtherList,
  getDevAndOtherList,
  updateDevOtherPosOne,
  updateDevList,
  updateDevOther,
  updateDevOtherTranche,
  getFenceManageAndPointListByPage,
} from "../../axios/api";

// 布置相关
import { click } from "ol/events/condition"; //限制添加锚点
import "ol/ol.css";
import ImageLayer from "ol/layer/Image";
import Map from "ol/Map";
import Projection from "ol/proj/Projection";
import Static from "ol/source/ImageStatic";
import View from "ol/View";
import { getCenter } from "ol/extent";
import { OverviewMap, defaults as defaultControls } from "ol/control.js";
// 图上图标相关
import OlFeature from "ol/Feature";
import OlGeomPoint from "ol/geom/Point";
import OlLayerVector from "ol/layer/Vector";
import OlSourceVector from "ol/source/Vector";
import Cluster from "ol/source/Cluster";
import OlStyleStyle from "ol/style/Style";
import OlStyleIcon from "ol/style/Icon";
import { Tile as TileLayer, Vector as VectorLayer } from "ol/layer";
import Overlay from "ol/Overlay";
import { OSM, Vector as VectorSource } from "ol/source";
import {
  Modify,
  Select,
  Translate,
  defaults as defaultInteractions,
} from "ol/interaction";
import { LineString, Polygon } from "ol/geom";

// 用来添加相关文字描述的
import Text from "ol/style/Text";
import { Circle as CircleStyle, Fill, Stroke, Style } from "ol/style";
import { unByKey } from "ol/Observable";

export default {
  components: {
    Menu,
    Project,
    basecard,
  },
  name: "BuildingManagement",
  data() {
    return {
      menuTitle: "",
      aoagw: this.$store.state.functionParts.aoagw,
      smoke: this.$store.state.functionParts.smoke,
      alertor: this.$store.state.functionParts.alertor,
      blesensor: this.$store.state.functionParts.blesensor,
      camera: this.$store.state.functionParts.camera,
      activeMenu: "0",
      i8n: this.$store.state.i18n,
      currentPoint: [],
      featureModify: "", //图标的拖拽控制器对象
      // MsubN: "", //左键显示子区域名，
      // Mname: "", //左键显示区域名
      // MnearsubN: "", //左键显示相邻子区域名
      vedio: false,
      vedio2: false,
      // deveuiNum: "",
      major: "",
      minor: "",
      contrForPrionum: this.$store.state.userInfo.prionum,
      tenantid_A: this.$store.state.userInfo.tenantid,
      superId: this.$store.state.userInfo.superid,
      tenantkey_A: this.$store.state.userInfo.tenantkey,
      userName: this.$store.state.userInfo.username,
      delprio: this.$store.state.userInfo.delprio,
      intoProjectid: this.$store.state.intoProjectid,
      intoProjectType: this.$store.state.intoProjectType,
      loading: false,
      trancheShow: false,
      tableData: [],
      buildid: "",
      currentProjectid: {
        groundid: "",
      },
      // searchList: {
      //   projectid: this.$store.state.intoProjectid,
      //   mapid: "",
      //   buildid: "",
      //   ground: "",
      //   groundid: "",
      //   page: 1,
      //   count: 20,
      // },
      TrancheDatas: {
        beaconids: "",
        tranche: "",
        alias: "",
      },
      currentPage2: 1,
      // total: 0,
      totalArrange: 0,
      dobuleClick: false, //判断是否连续点击了布置按钮
      arrange: false,
      pendingMapInit: null,
      glbExtent: null,
      // 布置相关
      caecelClock: false,
      clock: false,
      searchArrangeList: {
        devtype: "",
        projectid: "",
        inallot: "",
        inuse: "",
        workstate: "",
        page: "",
        count: "",
        deveui: "",
        alias: "",
      },
      // overlay: "", //鼠标左键单击显示设备号
      searchDeveui: "",
      searchAlias: "",
      searchInuse: "",
      mapLength: "",
      iconSrc: "",
      inuseType: [
        {
          index: 1,
          value: this.$t("floormanagement.value1"),
        },
        {
          index: 2,
          value: this.$t("floormanagement.value2"),
        },
      ],
      groundid: "", //进入的楼层编号
      fenceManageList: [],
      fenceVectorSource: null,
      fenceVectorLayer: null,
      fenceFeatures2d: [],
      selectArrangeData: "", //表格里选中要布置的设备信息
      arrangeData: [], //表格里的设备信息
      showTable: false, //是否显示图表
      editFeatures: false,
      setAreas: false,
      setAreaDeveui: "",
      radio: "",
      oldRadio: "",
      areaInfo: "",
      setAreasUrl1: "../../../static/1.jpg",
      setAreasUrl2: "../../../static/2.jpg",
      setAreasUrl3: "../../../static/3.jpg",
      setAreasUrl4: "../../../static/4.jpg",
      setAreasUrl6: "../../../static/6.jpg",
      setAreasUrl7: "../../../static/7.jpg",
      setAreasUrl8: "../../../static/8.jpg",
      setAreasUrl9: "../../../static/9.jpg",
      setAreasUrl11: "../../../static/11.jpg",
      setAreasUrl12: "../../../static/12.jpg",
      setAreasUrl13: "../../../static/13.jpg",
      setAreasUrl14: "../../../static/14.jpg",
      setAreasUrl15: "../../../static/15.jpg",
      arrangeFeatures: "", //已布置的设备
      editFeatureData: {
        deveui: "",
        alias: "",
        major: "",
        minor: "",
        devtype: "",
      }, //编辑地图上的图标信息

      editFeatureInfo: "", //选中地图上要编辑的图标信息
      menu_overlay: "",
      imgUrl: "",
      map: null,
      mapName: "allmap",
      vectorLayer: null,
      source: null,
      feature: null,
      showOther: false,
      // otherShow: false,
      show1: false,
      showBeacon: false,
      clearBeaconList: false,
      adjoinBeaconShow: false,
      adjoinBeacon: [],
      adjoinBeaconAlias: "",
      adjoinBeaconData: {
        beaconid: "",
        nearbeacons: "",
      },
      adjoinBeaconInfo: "",
      adjoinBeaconDataList: "",
      positionTrancheList: [],
      setTrancheList: [],
      addTranchePosition: false,
      projectTable: [],
      imageWidth: "",
      imageHeight: "", //记录2D地图的宽高，用作判断移动图标有没有超出地图
      sub: false, //是否是添加连接点状态
      polygonOnce: false, //监听绘制一次完成

      currentAdj: "", //当前选中的相邻点
      //3D 地图相关
      pointList: [],
      // pointNear: false,
      currentFeature: [],
      pointLists: "", //存放点的相邻关系

      changeMajor: true,
      changeMinor: true,

      // 图标显示相关
      showOption: this.$store.state.intoProjectType == 1 ? 1 : 4,
      showOptionName:
        this.$store.state.intoProjectType == 1
          ? this.$t("change.showAliases")
          : this.$t("change.showPosition"),
      showOptions: false, //是否显示
      isShowLines: false, //是否显示连接线

      select: null, //选中的点
      arrangeDragging: false, // 是否正在拖拽布置点（防止拖拽松手误触发 click 再布置）
      suppressMapClickUntil: 0,
      arrangeMoveToken: 0, // 拖拽保存请求序号，避免超时重载与慢请求叠加
      _mapInitGeneration: 0,
      _mapInitInFlight: false,
      _arrangeLoadToken: 0,
      reallength: 0,
      length: 0,
      realwidth: 0,
      width: 0,
      showDistance: false,
      distanceData: {
        x: 0,
        y: 0,
      },
    };
  },
  watch: {
    polygonOnce(newv) {
      if (newv) {
        this.closeSub();
        this.polygonOnce = false;
      }
    },
    activeMenu(news) {
      if (news == 0) {
        // if (this.intoProjectType == 1) {
        //   this.showOptions = true;
        // } else {
        this.showOptions = true;
        // }
      } else {
        this.showOptions = false;
      }
    },
    "$i18n.locale"() {
      this.i8n = this.$store.state.i18n;
      Object.assign(
        this.$data.inuseType,
        this.$options.data.call(this).inuseType
      );
      Object.assign(
        this.$data.showOptionName,
        this.$options.data.call(this).showOptionName
      );
    },
    arrange(val) {
      if (!val) {
        clearTimeout(this._arrangeOpenTimer);
        this._mapInitGeneration = (this._mapInitGeneration || 0) + 1;
        this.unobserveMapResize();
        return;
      }
      if (!this.pendingMapInit) {
        return;
      }
      // 仅作 @opened 未触发时的兜底；地图已在初始化或已创建则不再二次 init（云端慢时双开会导致设备加两遍）
      this._arrangeOpenTimer = setTimeout(() => {
        if (this.pendingMapInit && !this.map && !this._mapInitInFlight) {
          this.handleArrangeDialogOpened();
        }
      }, 350);
    },
  },
  methods: {
    // 切换显示图标下标
    showOptionsTrue(val) {
      this.showOption = Number(val);
      switch (this.showOption) {
        case 1:
          this.showOptionName = this.$t("change.showAliases");
          break;
        case 2:
          this.showOptionName = this.$t("change.showMajor16");
          break;
        case 3:
          this.showOptionName = this.$t("change.showMajor10");
          break;
        case 4:
          this.showOptionName = this.$t("change.showPosition");
          break;
        default:
          break;
      }
      this.clearArranges();
    },
    //点击表头显示十进制或十六进制
    changeBase(column) {
      if (column.label == "Major") {
        this.changMajor();
      } else if (column.label == "Minor") {
        this.changMinor();
      }
    },
    changMajor() {
      if (this.changeMajor) {
        this.arrangeData.forEach((item) => {
          item.major = parseInt(item.major, 16);
        });
      } else {
        this.arrangeData.forEach((item) => {
          item.major = item.major.toString(16);
          switch (item.major.length) {
            case 1:
              item.major = "000" + item.major;
              break;
            case 2:
              item.major = "00" + item.major;
              break;

            case 3:
              item.major = "0" + item.major;
              break;
            default:
              break;
          }
        });
      }

      this.changeMajor = !this.changeMajor;
    },
    changMinor() {
      if (this.changeMinor) {
        this.arrangeData.forEach((item) => {
          item.minor = parseInt(item.minor, 16);
        });
      } else {
        this.arrangeData.forEach((item) => {
          item.minor = item.minor.toString(16);
          switch (item.minor.length) {
            case 1:
              item.minor = "000" + item.minor;
              break;
            case 2:
              item.minor = "00" + item.minor;
              break;

            case 3:
              item.minor = "0" + item.minor;
              break;
            default:
              break;
          }
        });
      }

      this.changeMinor = !this.changeMinor;
    },
    // 一键解除布置
    removeGroundDevs() {
      var that = this;
      this.$confirm(this.$t("floormanagement.RemoveGroundDevText"), {
        customClass: "device-message-box",
        confirmButtonClass: "device-message-confirm",
        cancelButtonClass: "device-message-cancel",
        roundButton: false,
        confirmButtonText: this.$t("terminal.confirm"),
        cancelButtonText: this.$t("terminal.cancel"),
        type: "warning",
      }).then(() => {
        let data = {
          groundid: that.groundid,
          projectid: that.intoProjectid,
          type: that.intoProjectType,
        };
        removeGroundDev(
          data,
          that.tenantkey_A,
          that.tenantid_A,
          that.userName
        ).then((res) => {
          if (res.code == 1001) {
            that.$message({
              message: that.$t("terminal.tet28"),
              type: "success",
            });
            that.clearArranges();
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        });
      });
    },
    // 显示/隐藏图表
    setTable() {
      this.showTable = !this.showTable;
      if (this.arrange) {
        this.$nextTick(() => {
          this.scheduleMapResize();
        });
      }
    },
    // 选择表格数据
    menuClick(index, page) {
      var that = this;
      that.activeMenu = index;
      let data = {
        devtype: index,
        tenantid: that.contrForPrionum == 5 ? that.superId : that.tenantid_A,
        page: page,
        count: 20,
        projectid: that.intoProjectid,
        inuse: that.searchInuse,
      };
      switch (index) {
        case "0":
          that.changeMajor = true;
          that.changeMinor = true;
          if (that.$store.state.intoProjectType == 2) {
            //反向项目
            //获取设备位置信息,默认获取未布置的设备，不需要楼层编号groundid，放在表格里
            that.getGatewayPos(that.intoProjectid, 1);
          } else if (that.$store.state.intoProjectType == 1) {
            //正向项目
            //获取设备位置信息,默认获取未布置的设备，不需要楼层编号groundid，放在表格里
            that.getBeaconPos(that.intoProjectid, 1);
          }
          break;
        case "1":
          getDevOtherList(
            data,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              that.arrangeData = res.data.list;
              that.totalArrange = res.data.size;
            }
          });
          break;
        case "2":
          getDevOtherList(
            data,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              that.arrangeData = res.data.list;
              that.totalArrange = res.data.size;
            }
          });
          break;
        case "3":
          getDevOtherList(
            data,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              that.arrangeData = res.data.list;
              that.totalArrange = res.data.size;
            }
          });
          break;
        case "5":
          getDevOtherList(
            data,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              that.arrangeData = res.data.list;
              that.totalArrange = res.data.size;
            }
          });
          break;
        default:
          break;
      }
    },
    // 关闭视频
    closeVedio(id) {
      let myVideo = document.getElementById(id); //对应video标签的ID
      myVideo.pause();
      myVideo.currentTime = 0;
    },

    //添加单击选中事件
    selectSingleClick() {
      let that = this;
      //只给相邻点添加点击事件
      let arr = that.map.getLayers().getArray().slice();
      let list = [];
      arr.forEach((item) => {
        if (that.isFenceVectorLayer(item)) {
          return;
        }
        // 跳过底图等非矢量图层
        if (item && item.values_ && item.values_.wrapX == false) {
          return;
        }
        const values = that.getLayerFirstFeatureValues(item);
        if (values && !values.name) {
          list.push(item);
        }
      });

      const style = new OlStyleStyle({
        fill: new Fill({
          color: "rgba(255, 255, 255, 0.3)",
        }),
        stroke: new Stroke({
          color: "#ffcc33",
          width: 2,
        }),
        image: new OlStyleIcon({
          anchor: [0.5, 1],
          src: "../../../static/beacon_sos.png",
          scale: 1,
        }),
      });
      const select = new Select({
        style: style,
        hitTolerance: 1,
        condition: click,
      });
      that.map.addInteraction(select);

      select.on("select", (e) => {
        if (window.event.ctrlKey) {
          if (select.getFeatures().array_.length == 0) return;
          if (!select.getFeatures().array_[0].values_.alias) {
            select.getFeatures().array_[0].setStyle(
              new OlStyleStyle({
                fill: new Fill({
                  color: "rgba(255, 255, 255, 0.3)",
                }),
                stroke: new Stroke({
                  color: "#ccc",
                  width: 2,
                }),
                image: new CircleStyle({
                  radius: 7,
                  fill: new Fill({
                    color: "red",
                  }),
                }),
              })
            );
          }
          return;
        }
        that.currentFeature = select.getFeatures().array_;
        if (e.selected.length == 0) return;
        that.currentFeature.forEach((item, index) => {
          if (e.selected[0] && e.selected[0].ol_uid === item.ol_uid) {
            let image;
            if (item.values_.alias) {
              image = new OlStyleIcon({
                anchor: [0.5, 1],
                src:
                  index == 0
                    ? "../../../static/beacon_sos.png"
                    : "../../../static/beacon_green.png",
                scale: 1,
              });
            } else {
              image = new CircleStyle({
                radius: 7,
                fill: new Fill({
                  color: index == 0 ? "red" : "green",
                }),
              });
            }
            item.setStyle(
              new OlStyleStyle({
                fill: new Fill({
                  color: "rgba(255, 255, 255, 0.3)",
                }),
                stroke: new Stroke({
                  color: "#ccc",
                  width: 2,
                }),
                image: image,
              })
            );
          }
        });

        that.currentAdj = e.selected[0];
      });
    },

    //删除点和线 重新请求加载布置
    resetNear() {
      let that = this;
      let list = that.map.getLayers().getArray();
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (that.shouldRemoveVectorLayer(item)) {
          that.map.removeLayer(item);
          i--;
        }
      }
      that.addSubPolygon();
      if (that.intoProjectType == 1) {
        that.getArrangeBeaconPos(that.intoProjectid);
      } else {
        that.getArrangeGatewayPos(that.intoProjectid);
      }
      that.renderIndoorFences2d();
    },
    //设置相邻关系
    setAdj() {
      let that = this;
      if (that.currentFeature.length === 0) {
        that.$message({
          message: that.$t("floormanagement.Pleaseselectpoint"),
          type: "warning",
        });
        return;
      }
      if (that.currentFeature.length === 1) {
        that.$message({
          message: that.$t("floormanagement.adjacentpoint"),
          type: "warning",
        });
        return;
      }
      for (let i = 0; i < that.currentFeature.length; i++) {
        if (that.currentFeature[i].values_.devtype) {
          that.$message({
            message: that.$t("floormanagement.selectNonOther"),
            type: "warning",
          });
          return;
        }
      }
      let point = that.currentFeature[0];
      let pointidNears = that.currentFeature
        .map((item, index) => {
          if (index > 0) {
            return item.values_.id || item.values_.deveui;
          }
        })
        .slice(1)
        .join(",");
      let data = {
        groundid: that.groundid,
        pointid: point.values_.id || point.values_.deveui,
        pointidNears: pointidNears,
      };
      addPointNear(data, this.tenantkey_A, this.tenantid_A, this.userName).then(
        (res) => {
          if (res.code == 1001) {
            that.$message({
              message: that.$t("floormanagement.Layoutsuccessful"),
              type: "success",
            });
            that.resetNear();
            that.currentFeature = [];
            that.select.getFeatures().array_ = [];
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        }
      );
    },

    //关闭绘制点操作
    closeSub() {
      this.sub = false;
      unByKey(this.mapClickEvent);
      this.map.removeInteraction(this.draw);
      this.map.removeInteraction(this.snap);
      // this.selectSingleClick();
      this.mapClick();
      // this.select.getFeatures().array_ = [];
    },
    // 添加连接点
    setSub() {
      this.currentAdj = "";
      // this.map.removeInteraction(this.featureModify);
      unByKey(this.mapClickEvent);
      this.sub = true;
      let that = this;
      let coodinate;
      this.mapClickEvent = this.map.on("click", (evt) => {
        if (!that.mapLength) {
          that.$message({
            message: that.$t("floormanagement.Noactualsize"),
            type: "warning",
          });
          return;
        }
        coodinate = evt.coordinate;

        let style = new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 0.5],
            src: "../../../static/near.png",
            scale: 0.3,
          }),
        });
        var startMarker = new OlFeature({
          point: true,
          geometry: new OlGeomPoint([coodinate[0], coodinate[1]]),
        });
        var adjSource = new OlSourceVector({
          features: [startMarker],
        });
        var adjPoint = new OlLayerVector({
          source: adjSource,
          style: style,
          zIndex: 10000,
        });
        this.map.addLayer(adjPoint);

        let data1 = {
          groundid: this.groundid,
          nodeX: coodinate[0],
          nodeY: coodinate[1],
        };
        addPoint(data1, this.tenantkey_A, this.tenantid_A, this.userName).then(
          (res) => {
            if (res.code == 1001) {
              that.$message({
                message: that.$t("floormanagement.Layoutpointsuccess"),
                type: "success",
              });
              startMarker.set("id", res.data);
              // that.select.getFeatures().array_ = [];
            } else {
              that.$message({
                message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                type: "error",
              });
            }
          }
        );
        // this.modifyFeature(this.map, adjPoint.getSource(), adjPoint);
      });
    },
    projectList() {
      return this.projectTable.filter((item) => {
        return item.id !== this.groundid;
      });
    },
    getProjectLists() {
      var that = this;
      let data = {
        buildid: this.buildid,
      };
      getBuildGroundList(
        data,
        that.tenantkey_A,
        that.tenantid_A,
        that.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.projectTable = res.data.list;
        }
      });
    },
    //区域设置
    editTranche(val) {
      var that = this;
      this.currentProjectid.groundid = "";
      this.getProjectLists();
      if (val == "position") {
        let data = {
          site: true,
          groundid: this.groundid,
          projectid:
            that.contrForPrionum == 5
              ? that.$store.state.projectid
              : that.$store.state.intoProjectid,
        };
        getTranche(data, that.tenantkey_A, that.tenantid_A, that.userName).then(
          (res) => {
            if (res.code == 1001) {
              that.positionTrancheList = res.data;
              for (let i = 0; i < that.positionTrancheList.length; i++) {
                if (that.positionTrancheList[i].fremove == 1) {
                  that.positionTrancheList[i].fremove = true;
                } else {
                  that.positionTrancheList[i].fremove = false;
                }
              }
              that.addTranchePosition = true;
            } else {
              that.$message({
                message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                type: "error",
              });
            }
          }
        );
      }
    },
    addTrancheRowPosition() {
      this.positionTrancheList.push({});
    },
    //导入区域
    importTranchePosition(val) {
      if (!val) return;
      var that = this;
      let data = {
        site: true,
        projectid:
          this.contrForPrionum == 5
            ? this.$store.state.projectid
            : this.$store.state.intoProjectid,
        groundid: this.currentProjectid.groundid,
      };

      getTranche(data, this.tenantkey_A, this.tenantid_A, this.userName).then(
        (res) => {
          if (res.code == 1001) {
            if (res.data.length > 0) {
              // //导入后自动去重
              let arr = res.data;
              that.positionTrancheList.forEach((i) => {
                arr.forEach((j, index) => {
                  if (j.name == i.name) {
                    arr.splice(index, 1);
                  }
                });
              });
              arr.forEach((item) => {
                that.positionTrancheList.push({ name: item.name, id: "" });
              });
              for (let i = 0; i < that.positionTrancheList.length; i++) {
                if (that.positionTrancheList[i].fremove == 1) {
                  that.positionTrancheList[i].fremove = true;
                } else {
                  that.positionTrancheList[i].fremove = false;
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
    //删除区域
    deleTrancheRowPosition(index, name, id) {
      var that = this;
      if (
        (this.$store.state.userInfo.prionum == 5 && this.delprio == 2) ||
        (this.$store.state.userInfo.prionum == 4 && this.delprio == 2)
      ) {
        that.$message({
          message: that.$t("warning.permissiondelete"),
          type: "warning",
        });
        return;
      }
      if (!id) {
        this.positionTrancheList.splice(index, 1);
      } else {
        let data = {
          site: true,
          id: id,
          name: name,
          projectid:
            this.contrForPrionum == 5
              ? this.$store.state.projectid
              : this.$store.state.intoProjectid,
        };
        delTranche(
          JSON.stringify(data),
          this.tenantkey_A,
          this.tenantid_A,
          this.userName
        ).then((res) => {
          if (res.code == 1001) {
            that.positionTrancheList.splice(index, 1);
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        });
      }
    },
    // 区域管理
    addTrancheRowTruePosition() {
      var that = this;
      let flag = false;
      let flag1 = false;
      let hash = {};
      $.each(this.positionTrancheList, function (i, n) {
        if (n.id === undefined) {
          n.id = "";
        }
        if (!n.name) {
          flag = true;
        }
        if (hash[n.name]) {
          flag1 = true;
        }
        hash[n.name] = true;
      });
      if (flag) {
        that.$message({
          message: that.$t("floormanagement.tippp4"),
          type: "error",
        });
        return;
      }
      if (flag1) {
        that.$message({
          message: that.$t("floormanagement.tippp5"),
          type: "error",
        });
        return;
      }
      let data = {
        site: true,
        tranches: JSON.parse(JSON.stringify(this.positionTrancheList)),
        groundid: that.groundid,
        projectid:
          this.contrForPrionum == 5
            ? this.$store.state.projectid
            : this.$store.state.intoProjectid,
      };
      for (let i = 0; i < data.tranches.length; i++) {
        if (
          data.tranches[i].fremove === true ||
          data.tranches[i].fremove === 1
        ) {
          data.tranches[i].fremove = 1;
        } else {
          data.tranches[i].fremove = 2;
        }
      }
      data.tranches = JSON.stringify(data.tranches);
      addTranche(data, this.tenantkey_A, this.tenantid_A, this.userName).then(
        (res) => {
          if (res.code == 1001) {
            that.$message({
              message: that.$t("Building.Setsuccessfully"),
              type: "success",
            });
            that.addTranchePosition = false;
            flag = false;
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
            flag = false;
          }
        }
      );
    },
    addTrancheRowCancelPosition() {
      this.addTranchePosition = false;
      this.positionTrancheList = [];
    },

    fitMapViewToExtent(extent) {
      if (!this.map) {
        return;
      }
      const size = this.map.getSize();
      if (!size || size[0] <= 0 || size[1] <= 0) {
        return;
      }
      this.map.getView().fit(extent, {
        size,
        padding: [20, 20, 20, 20],
        constrainResolution: false,
        maxZoom: 6,
      });
    },

    // 清除地图上已布置的设备图标层（保留底图、围栏、连接点/连线）
    clearArrangeDeviceLayersOnly() {
      if (!this.map) return;
      const layers = this.map.getLayers().getArray().slice();
      for (let i = layers.length - 1; i > 0; i--) {
        const layer = layers[i];
        if (this.isFenceVectorLayer && this.isFenceVectorLayer(layer)) continue;
        const source = layer.getSource && layer.getSource();
        if (!source || typeof source.getFeatures !== "function") continue;
        if (source.image_) continue;
        const feats = source.getFeatures();
        if (!feats || !feats.length) continue;
        const props =
          (feats[0].values_ ||
            (feats[0].getProperties && feats[0].getProperties())) ||
          {};
        // 只清设备图标；连接点(point)与相邻连线保留
        if (props.point && !props.deveui) continue;
        if (!(props.deveui || props.beaconid || props.alias)) continue;
        this.map.removeLayer(layer);
      }
    },
    // 同一设备号只保留一个图层，去掉拖拽/重载产生的重复图标
    dedupeArrangeDeviceLayers() {
      if (!this.map) return;
      const seen = Object.create(null);
      const layers = this.map.getLayers().getArray().slice();
      for (let i = 0; i < layers.length; i++) {
        const layer = layers[i];
        if (this.isFenceVectorLayer && this.isFenceVectorLayer(layer)) continue;
        const source = layer.getSource && layer.getSource();
        if (!source || typeof source.getFeatures !== "function") continue;
        const feats = source.getFeatures();
        if (!feats || !feats.length) continue;
        const props =
          (feats[0].values_ ||
            (feats[0].getProperties && feats[0].getProperties())) ||
          {};
        const key = props.deveui || props.beaconid || "";
        if (!key) continue;
        if (seen[key]) {
          this.map.removeLayer(layer);
        } else {
          seen[key] = true;
        }
      }
    },
    // 可拖拽的布置要素：设备点 / 连接点；排除围栏、连线等
    isMovableArrangeFeature(feature, layer) {
      if (layer && typeof layer.get === "function") {
        if (layer.get("isElectronicFenceLayer")) return false;
      }
      if (!feature || typeof feature.getGeometry !== "function") return false;
      const geom = feature.getGeometry();
      if (!geom) return false;
      const gType = geom.getType();
      if (
        gType === "LineString" ||
        gType === "MultiLineString" ||
        gType === "Polygon" ||
        gType === "MultiPolygon"
      ) {
        return false;
      }
      const props =
        typeof feature.getProperties === "function"
          ? feature.getProperties()
          : feature.values_ || {};
      return !!(
        props.deveui ||
        props.alias ||
        props.point ||
        (props.id && props.xy)
      );
    },
    //初始化地图
    isInsideMap(x, y) {
      const [minX, minY, maxX, maxY] = this.glbExtent || [0, 0, this.imageWidth, this.imageHeight];
      return x >= minX && x <= maxX && y >= minY && y <= maxY;
    },
    mapInit(x, y, info) {
      this.imageWidth = x;
      this.imageHeight = y;
      var that = this;
      var extent = this.glbExtent || [0, 0, x, y];
      const projectionCode = `arrange-image-${that.groundid || info.id}-${x}-${y}`;
      var projection = new Projection({
        code: projectionCode,
        units: "pixels",
        extent: extent,
      });
      const runInit = () => {
        const mapEl = that.$refs.map;
        if (!mapEl) {
          return;
        }
        if (that.map) {
          that.map.setTarget(null);
          that.map = null;
        }
        that.forceMapContainerSize();

        that.select = new Select({
          hitTolerance: 16,
          filter: that.isMovableArrangeFeature,
        });
        // 单击选中
        that.select.on("select", (e) => {
          // if(that.select==null)return
          if (window.event && window.event.ctrlKey) {
            if (that.select.getFeatures().array_.length == 0) return;
            if (!that.select.getFeatures().array_[0].values_.alias) {
              that.select.getFeatures().array_[0].setStyle(
                new OlStyleStyle({
                  fill: new Fill({
                    color: "rgba(255, 255, 255, 0.3)",
                  }),
                  stroke: new Stroke({
                    color: "#ccc",
                    width: 2,
                  }),
                  image: new CircleStyle({
                    radius: 7,
                    fill: new Fill({
                      color: "red",
                    }),
                  }),
                })
              );
            }
            return;
          }
          that.currentFeature = that.select.getFeatures().array_;
          if (e.selected.length == 0) return;
          that.currentFeature.forEach((item, index) => {
            if (e.selected[0] && e.selected[0].ol_uid === item.ol_uid) {
              let image;
              if (item.values_.alias) {
                image = new OlStyleIcon({
                  anchor: [0.5, 1],
                  src:
                    index == 0
                      ? "../../../static/beacon_sos.png"
                      : "../../../static/beacon_green.png",
                  scale: 1,
                });
              } else {
                image = new CircleStyle({
                  radius: 7,
                  fill: new Fill({
                    color: index == 0 ? "red" : "green",
                  }),
                });
              }
              item.setStyle(
                new OlStyleStyle({
                  fill: new Fill({
                    color: "rgba(255, 255, 255, 0.3)",
                  }),
                  stroke: new Stroke({
                    color: "#ccc",
                    width: 2,
                  }),
                  image: image,
                })
              );
            }
          });

          that.currentAdj = e.selected[0];
        });

        // 不绑定 select 集合：否则命中到文字/连线时无法拖动，地图会被当成平移
        const translate = new Translate({
          hitTolerance: 16,
          filter: that.isMovableArrangeFeature,
        });

        let old = [];
        let oldFeature = "";
        //选中点相关线集合
        let lines = [];
        //选中点相关线的坐标集合
        let xy = [];
        let currentFeature = "";
        let differX = 0,
          differY = 0;

        //开始移动
        translate.on("translatestart", (e) => {
          that.arrangeDragging = true;
          const moved =
            (e.features && e.features.getArray && e.features.getArray()[0]) ||
            (e.features && e.features.array_ && e.features.array_[0]);
          if (!moved) {
            that.arrangeDragging = false;
            return;
          }
          let list = that.map.getLayers().getArray();
          //获取选中的点信息 用于判断线的移动端点
          let feature = moved.values_ || moved.getProperties();
          if (feature.xy) {
            differX = e.coordinate[0] - feature.xy[0];
            differY = e.coordinate[1] - feature.xy[1];
          }
          currentFeature = moved;
          oldFeature = feature;
          let LayerArrays = [];
          //获选中点相关的线集合
          list.forEach((item) => {
            const source = item && item.getSource && item.getSource();
            if (!source || source.image_ || typeof source.getFeatures !== "function") {
              return;
            }
            const firstFeat = source.getFeatures()[0];
            if (!firstFeat) return;
            const values = firstFeat.values_ || firstFeat.getProperties();
            if (!values) return;
            if (feature.id) {
              if (values.perid === feature.id || values.subid === feature.id) {
                LayerArrays.push(item);
              }
            }
            if (feature.deveui) {
              if (
                values.perid === feature.deveui ||
                values.subid === feature.deveui
              ) {
                LayerArrays.push(item);
              }
            }
          });
          old = e.mapBrowserEvent.coordinate;
          lines = LayerArrays;
          //获取线的坐标集合
          xy = [];
          lines.forEach((item) => {
            const firstFeat = item.getSource().getFeatures()[0];
            if (!firstFeat || !oldFeature.xy) return;
            const flatCoordinates = firstFeat.getGeometry().flatCoordinates;
            //为了判断端点移动 线需要移动的端点坐标设为0
            if (
              flatCoordinates[0] === oldFeature.xy[0] &&
              flatCoordinates[1] === oldFeature.xy[1]
            ) {
              xy.push([0, 0, flatCoordinates[2], flatCoordinates[3]]);
            } else if (
              flatCoordinates[2] === oldFeature.xy[0] &&
              flatCoordinates[3] === oldFeature.xy[1]
            ) {
              xy.push([flatCoordinates[0], flatCoordinates[1], 0, 0]);
            }
          });
        });

        //移动中
        translate.on("translating", function (e) {
          //遍历该点的相关线
          lines.forEach((item, index) => {
            if (!xy[index]) return;
            const firstFeat = item.getSource() && item.getSource().getFeatures()[0];
            if (!firstFeat) return;
            //移动线，端点坐标为0的就设置为移动中的坐标
            firstFeat.getGeometry().setCoordinates([
              [
                xy[index][0] == 0
                  ? e.mapBrowserEvent.coordinate[0] - differX
                  : xy[index][0],
                xy[index][1] == 0
                  ? e.mapBrowserEvent.coordinate[1] - differY
                  : xy[index][1],
              ],
              [
                xy[index][2] == 0
                  ? e.mapBrowserEvent.coordinate[0] - differX
                  : xy[index][2],
                xy[index][3] == 0
                  ? e.mapBrowserEvent.coordinate[1] - differY
                  : xy[index][3],
              ],
            ]);
          });
        });

        //移动结束
        translate.on("translateend", function (e) {
          that.arrangeDragging = false;
          // 拖拽松手后忽略紧随其后的 click（云端更容易误触发再布置）
          that.suppressMapClickUntil = Date.now() + 800;
          const movedFeat =
            currentFeature ||
            (e.features && e.features.getArray && e.features.getArray()[0]) ||
            (e.features && e.features.array_ && e.features.array_[0]);
          const movedVals =
            (movedFeat && (movedFeat.values_ || movedFeat.getProperties())) ||
            {};
          //没有移动点就不执行
          if (
            !movedFeat ||
            (old[0] === e.mapBrowserEvent.coordinate[0] &&
              old[1] === e.mapBrowserEvent.coordinate[1])
          ) {
            old = [];
            lines = [];
            oldFeature = "";
            xy = [];
            return;
          }

          // 以拖拽后的几何坐标为准（比鼠标坐标减偏移更稳）
          const geom = movedFeat.getGeometry && movedFeat.getGeometry();
          const newCoord =
            (geom && geom.getCoordinates && geom.getCoordinates()) ||
            [
              e.mapBrowserEvent.coordinate[0] - differX,
              e.mapBrowserEvent.coordinate[1] - differY,
            ];
          const nodeX = Number(newCoord[0]);
          const nodeY = Number(newCoord[1]);

          if (!that.isInsideMap(nodeX, nodeY)) {
            that.$message({
              message: that.$t("floormanagement.Beyondthemap"),
              type: "warning",
            });
            that.clearArranges();
            old = [];
            lines = [];
            oldFeature = "";
            xy = [];
            return;
          }

          // 先写回本地 xy，避免后续逻辑读到旧坐标
          if (movedFeat.set) {
            movedFeat.set("xy", [nodeX, nodeY]);
            movedFeat.set("x", nodeX);
            movedFeat.set("y", nodeY);
            if (movedVals.longi !== undefined || movedVals.alias) {
              movedFeat.set("longi", nodeX);
              movedFeat.set("lati", nodeY);
            }
          }

          const loading = that.$loading({
            lock: true,
            text: "loading",
            spinner: "el-icon-loading",
            background: "rgba(256, 256, 256, 0.7)",
          });

          // 云端首次保存可能超过 5s；超时里 clearArranges 会与仍保留的旧图层叠加成重复图标
          const moveToken = ++that.arrangeMoveToken;
          let finished = false;
          let tryCount = 0;
          const maxTry = 3;
          const timeoutMs = 20000;
          let timer = setTimeout(() => {
            if (finished || moveToken !== that.arrangeMoveToken) return;
            // 仅提示，不重建图层（重建是重复图标的主因）
            that.$message({
              message: that.$t("floormanagement.Requesttimedout"),
              type: "warning",
            });
            loading.close();
          }, timeoutMs);

          const doneOk = () => {
            if (moveToken !== that.arrangeMoveToken) return;
            finished = true;
            clearTimeout(timer);
            that.dedupeArrangeDeviceLayers();
            that.$message({
              message: that.$t("Building.Layoutsuccessful"),
              type: "success",
            });
            setTimeout(() => loading.close(), 300);
          };
          const doneFail = (res) => {
            if (moveToken !== that.arrangeMoveToken) return;
            finished = true;
            clearTimeout(timer);
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
            loading.close();
            that.clearArranges();
          };
          const savePoint = () => {
            tryCount += 1;
            const data = {
              groundid: that.groundid,
              pointid:
                movedVals.id ||
                (movedVals.features &&
                  movedVals.features[0] &&
                  movedVals.features[0].values_ &&
                  movedVals.features[0].values_.id),
              nodeX,
              nodeY,
            };
            updatePoint(
              data,
              that.tenantkey_A,
              that.tenantid_A,
              that.userName
            ).then((res) => {
              if (moveToken !== that.arrangeMoveToken) return;
              if (res.code == 1001) {
                doneOk();
              } else if (tryCount < maxTry) {
                savePoint();
              } else {
                doneFail(res);
              }
            });
          };
          const saveDevice = () => {
            tryCount += 1;
            const data = {
              projectid: that.intoProjectid,
              groundid: that.groundid,
              deveui:
                movedVals.deveui ||
                (movedVals.features &&
                  movedVals.features[0] &&
                  movedVals.features[0].values_ &&
                  movedVals.features[0].values_.deveui),
              longi: nodeX,
              lati: nodeY,
              falg: true,
            };
            let req;
            if (movedVals.devtype) {
              data.devtype = movedVals.devtype;
              req = updateDevOtherPosOne(
                data,
                that.tenantkey_A,
                that.tenantid_A,
                that.userName
              );
            } else if (that.intoProjectType == 1) {
              req = updateBeaconPosOne(
                data,
                that.tenantkey_A,
                that.tenantid_A,
                that.userName
              );
            } else {
              req = updateDevListPosOne(
                data,
                that.tenantkey_A,
                that.tenantid_A,
                that.userName
              );
            }
            req.then((res) => {
              if (moveToken !== that.arrangeMoveToken) return;
              if (res.code == 1001) {
                doneOk();
              } else if (tryCount < maxTry) {
                saveDevice();
              } else {
                doneFail(res);
              }
            });
          };

          const isPoint =
            movedVals.point ||
            (movedVals.features &&
              movedVals.features[0] &&
              movedVals.features[0].values_ &&
              movedVals.features[0].values_.point);
          const isDevice =
            movedVals.alias ||
            movedVals.deveui ||
            (movedVals.features &&
              movedVals.features[0] &&
              movedVals.features[0].values_ &&
              (movedVals.features[0].values_.alias ||
                movedVals.features[0].values_.deveui));

          if (isPoint) {
            savePoint();
          } else if (isDevice) {
            saveDevice();
          } else {
            clearTimeout(timer);
            loading.close();
          }

          old = [];
          lines = [];
          oldFeature = "";
          xy = [];
        });
        const overviewMapControl = new OverviewMap({
          layers: [
            new ImageLayer({
              source: new Static({
                url: that.imgUrl,
                projection: projection,
                imageExtent: extent,
                imageSize: that.glbExtent ? undefined : [x, y],
              }),
            }),
          ],
          collapsed: false,
          view: new View({
            projection: projection,
            zoom: 1,
          }),
        });
        let control;
        if (info.reallength > 60 || info.realwidth > 60) {
          control = true;
        } else {
          control = false;
        }
        this.map = new Map({
          controls: control
            ? defaultControls().extend([overviewMapControl])
            : null,
          interactions: defaultInteractions().extend([that.select, translate]),
          layers: [
            new ImageLayer({
              source: new Static({
                url: that.imgUrl,
                projection: projection,
                imageExtent: extent,
                imageSize: that.glbExtent ? undefined : [x, y],
              }),
            }),
          ],
          target: mapEl,
          view: new View({
            projection: projection,
            center: getCenter(extent),
            zoom: 2,
            maxZoom: 6,
            minZoom: 1,
          }),
        });
        this.syncMapSize();
        this.$nextTick(() => {
          that.fitMapViewToExtent(extent);
          that.syncMapSize();
        });
        this.observeMapResize();
        this.mapClick();
        this.mapRightClick(that.map);
        this.addSubPolygon();
        if (this.$store.state.intoProjectType == 2) {
          //反向项目
          //获取设备位置信息,默认获取未布置的设备，不需要楼层编号groundid，放在表格里
          that.getGatewayPos(info.projectid, 1);
          //获取设备位置信息，在地图上显示，获取已布置的设备,需要楼层编号
          that.getArrangeGatewayPos(info.projectid);
        } else if (that.$store.state.intoProjectType == 1) {
          //正向项目
          //获取设备位置信息,默认获取未布置的设备，不需要楼层编号groundid，放在表格里
          that.getBeaconPos(info.projectid, 1);
          //获取设备位置信息，在地图上显示，获取已布置的设备,需要楼层编号
          that.getArrangeBeaconPos(info.projectid);
        }
        that.loadIndoorFences();
      };
      runInit();
    },

    //单击布置
    mapClick() {
      var that = this;
      var x, y, coodinate;
      this.mapClickEvent = this.map.on("click", (evt) => {
        // 拖拽移动已布置设备时，松手可能连带触发 click，云端更容易出现，需忽略
        if (that.arrangeDragging || Date.now() < that.suppressMapClickUntil) {
          return;
        }
        var feature = this.map.forEachFeatureAtPixel(
          evt.pixel,
          function (feature, layer) {
            if (that.isMovableArrangeFeature(feature, layer)) {
              coodinate = evt.coordinate;
              return feature;
            }
          },
          { hitTolerance: 8 }
        );
        // 点在已有设备/连接点上：只做选中，不再二次布置
        if (feature) {
          return;
        }
        if (that.selectArrangeData == null || that.selectArrangeData == "") {
          // that.$message({
          //   message: "请选择未使用的设备！",
          //   type: "warning",
          // });
        } else {
          x = evt.coordinate[0];
          y = evt.coordinate[1];
          if (!that.isInsideMap(x, y)) {
            // 超出地图，重新加载
            that.$message({
              message: that.$t("floormanagement.deploymap"),
              type: "warning",
            });
            return;
          }
          var info;
          if (that.activeMenu != "0") {
            info = {
              x: x,
              y: y,
              xy: [x, y],
              alias: that.selectArrangeData.alias,
              deveui: that.selectArrangeData.deveui,
              major: that.selectArrangeData.major,
              minor: that.selectArrangeData.minor,
              devtype: that.selectArrangeData.devtype,
              tranche: that.selectArrangeData.tranche,
            };
            if (that.activeMenu == "5") {
              info.major = that.selectArrangeData.mode;
              info.minor = that.selectArrangeData.scheme;
            }
          } else {
            if (that.$store.state.intoProjectType == 1) {
              info = {
                x: x,
                y: y,
                xy: [x, y],
                alias: that.selectArrangeData.alias,
                deveui: that.selectArrangeData.beaconid,
                major: that.selectArrangeData.major,
                minor: that.selectArrangeData.minor,
                type: that.selectArrangeData.type,
                tranche: that.selectArrangeData.tranche,
                clockin: that.selectArrangeData.clockin,
                anglimit: that.selectArrangeData.anglimit,
                nearbeacons: "",
              };
            } else if (that.$store.state.intoProjectType == 2) {
              info = {
                x: x,
                y: y,
                alias: that.selectArrangeData.alias,
                deveui: that.selectArrangeData.deveui,
                major: that.selectArrangeData.major,
                minor: that.selectArrangeData.minor,
                type: "",
                tranche: that.selectArrangeData.tranche,
                clockin: that.selectArrangeData.clockin,
                anglimit: that.selectArrangeData.anglimit,
                nearbeacons: "",
              };
            }
          }
          that.addIconMarker(that.map, info);
        }
        // }
      });
    },

    //在地图上加载已布置的设备
    addIconMarkers(map, info) {
      var that = this;
      let alias = info.alias;
      switch (this.showOption) {
        case 1:
          alias = info.alias;
          break;
        case 2:
          alias = info.major + "/" + info.minor;
          break;
        case 3:
          alias = parseInt(info.major, 16) + "/" + parseInt(info.minor, 16);
          break;
        default:
          break;
      }
      if (info.devtype) {
        alias = info.alias;
        var startMarker = new OlFeature({
          x: info.lastx,
          y: info.lasty,
          xy: [info.lastx, info.lasty],
          alias: info.alias,
          deveui: info.deveui,
          devtype: info.devtype,
          major: info.mode,
          minor: info.scheme,
          tranche: info.tranche || "",
          geometry: new OlGeomPoint([info.lastx, info.lasty]),
        });
      } else {
        if (this.$store.state.intoProjectType == 1) {
          //正向项目
          var startMarker = new OlFeature({
            x: info.longi,
            y: info.lati,
            xy: [info.longi, info.lati],
            alias: info.alias,
            deveui: info.beaconid,
            major: info.major,
            minor: info.minor,
            type: info.type,
            clockin: info.clockin,
            anglimit: info.anglimit,
            tranche: info.tranche || "",
            nearbeacons: "",
            geometry: new OlGeomPoint([info.longi, info.lati]),
          });
        } else if (this.$store.state.intoProjectType == 2) {
          alias = info.alias;
          //反向项目
          var startMarker = new OlFeature({
            x: info.lastx,
            y: info.lasty,
            xy: [info.lastx, info.lasty],
            alias: info.alias,
            deveui: info.deveui,
            major: info.major,
            minor: info.minor,
            type: "",
            clockin: info.clockin,
            anglimit: info.anglimit,
            tranche: info.tranche || "",
            nearbeacons: "",
            geometry: new OlGeomPoint([info.lastx, info.lasty]),
          });
        }
      }

      var source = new OlSourceVector({
        features: [startMarker],
      });
      var style;
      var names = "";
      if (that.showOption == 4) {
        names = info.tranche ? "/" + info.tranche : "";
      }

      if (info.devtype) {
        let src;
        switch (info.devtype) {
          case 1:
            src = "../../../static/aoa.png";
            break;
          case 2:
            src = "../../../static/smoke.png";
            break;
          case 3:
            src = "../../../static/alarm.png";
            break;
          case 5:
            src = "../../../static/camera.png";
            break;
          default:
            break;
        }
        style = new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 1],
            src: src,
            scale: 1,
          }),
          //设置图片下面显示的字体样式和内容
          text: new Text({
            text: alias + names,
            font: "14px font-size",
            fill: new Fill({
              color: "blue",
            }),
            offsetY: 10, //文字偏移量
          }),
        });
      } else {
        if (this.$store.state.intoProjectType == 1) {
          if (info.type == 2) {
            // 告警信标用另一种图标表示
            style = new OlStyleStyle({
              image: new OlStyleIcon({
                anchor: [0.5, 1],
                src: "../../../static/beacon_sos.png",
                scale: 1,
              }),
              //设置图片下面显示的字体样式和内容
              text: new Text({
                text: alias + names,
                font: "14px font-size",
                fill: new Fill({
                  color: "blue",
                }),
                offsetY: 10, //文字偏移量
              }),
            });
          } else if (
            (info.type == 1 && info.clockin == 1) ||
            (this.$store.state.intoProjectType == 2 && info.clockin == 1)
          ) {
            // 打卡点用另一种图标表示
            style = new OlStyleStyle({
              image: new OlStyleIcon({
                anchor: [0.5, 1],
                src: "../../../static/clock.png",
                scale: 1,
              }),
              //设置图片下面显示的字体样式和内容
              text: new Text({
                text: alias + names,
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
                src: that.iconSrc,
                scale: 1,
              }),
              //设置图片下面显示的字体样式和内容
              text: new Text({
                text: alias + names,
                font: "14px font-size",
                fill: new Fill({
                  color: "blue",
                }),
                offsetY: 10, //文字偏移量
              }),
            });
          }
        }
        if (this.$store.state.intoProjectType == 2) {
          if (info.clockin == 1) {
            // 打卡点用另一种图标表示
            style = new OlStyleStyle({
              image: new OlStyleIcon({
                anchor: [0.5, 1],
                src: "../../../static/clock.png",
                scale: 1,
              }),
              //设置图片下面显示的字体样式和内容
              text: new Text({
                text: alias + names,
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
                src: that.iconSrc,
                scale: 1,
              }),
              //设置图片下面显示的字体样式和内容
              text: new Text({
                text: alias + names,
                font: "14px font-size",
                fill: new Fill({
                  color: "blue",
                }),
                offsetY: 10, //文字偏移量
              }),
            });
          }
        }
      }
      var vectorLayer = new OlLayerVector({
        source: source,
        style: style,
        zIndex: 100,
      });
      map.addLayer(vectorLayer);
    },
    //加载已布置的相邻关系和相邻点
    addSubPolygon() {
      let that = this;
      let data = {
        groundid: this.groundid,
      };
      //布置点
      getPointAndNearList(
        data,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code === 1001) {
          that.pointLists = res.data;
          if (that.isShowLines == false) return;
          let pointList = res.data;
          let style = new OlStyleStyle({
            image: new OlStyleIcon({
              anchor: [0.5, 0.5],
              src: "../../../static/near.png",
              scale: 0.3,
            }),
          });
          //扁平化数组 变成线的数组
          let list = [];
          pointList.forEach((item) => {
            // 判断是否为连接点
            if (!isNaN(Number(item.pointid)) && item.pointid.length != 8) {
              var startMarker = new OlFeature({
                id: item.pointid,
                geometry: new OlGeomPoint([item.nodeX, item.nodeY]),
                point: true,
                xy: [item.nodeX, item.nodeY],
              });
              var source = new OlSourceVector({
                features: [startMarker],
              });
              let adjPoint = new OlLayerVector({
                source: source,
                style: style,
                zIndex: 10000,
              });

              this.map.addLayer(adjPoint);
              // this.modifyFeature(this.map, adjPoint.getSource(), adjPoint);
            }

            if (item.list.length !== 0) {
              item.list.forEach((item1) => {
                list.push([item1, item]);
              });
            }
          });
          if (!that.isShowLines) return;
          //去重数组，防止重复添加线
          let f = false;
          let arr = [];
          list.forEach((item) => {
            if (arr.length === 0) {
              arr.push(item);
            } else {
              //新数组里已存在的就不添加
              arr.forEach((i) => {
                if (
                  item[0].pointid === i[1].pointid &&
                  item[1].pointid === i[0].pointid
                ) {
                  f = true;
                }
              });
              if (!f) {
                arr.push(item);
              }
              f = false;
            }
          });
          let lines = [];
          //遍历线数组添加线
          arr.forEach((element, index) => {
            let p = [element[0].nodeX, element[0].nodeY];
            let p1 = [element[1].nodeX, element[1].nodeY];
            var line = new LineString([p, p1]);
            let feature = new OlFeature({
              geometry: line,
              name: "Line",
              perid: element[0].pointid,
              subid: element[1].pointid,
              per: [element[0].nodeX, element[0].nodeY],
              sub: [element[1].nodeX, element[1].nodeY],
            });
            lines.push(feature);
            let sourceVec = new VectorSource({
              features: [feature],
            });
            var vectorLayer = new VectorLayer({
              source: sourceVec,
              style: new Style({
                stroke: new Stroke({
                  width: 2,
                  color: "#ccc",
                }),
              }),
            });
            this.map.addLayer(vectorLayer);
          });
        }
      });
    },
    //添加图标
    addIconMarker(map, info) {
      var that = this;
      if (info.alias == undefined || info.deveui == undefined) {
        that.$message({
          message: that.$t("floormanagement.unuseddevice"),
          type: "warning",
        });
      } else {
        let alias = info.alias;
        var names = "";
        if (that.showOption == 4) {
          names = info.tranche ? "/" + info.tranche : "";
        }
        switch (that.showOption) {
          case 1:
            alias = info.alias;
            break;
          case 2:
            alias = info.major + "/" + info.minor;
            break;
          case 3:
            alias = parseInt(info.major, 16) + "/" + parseInt(info.minor, 16);
            break;
          default:
            break;
        }
        if (info.devtype) {
          alias = info.alias;
        }
        var startMarker = new OlFeature({
          xy: [info.x, info.y],
          x: info.x,
          y: info.y,
          alias: info.alias,
          deveui: info.deveui,
          major: info.major,
          minor: info.minor,
          anglimit: info.anglimit,
          type: info.type || "",
          devtype: info.devtype || "",
          clockin: info.clockin || "",
          tranche: info.tranche || "",
          nearbeacons: "",
          geometry: new OlGeomPoint([info.x, info.y]),
        });
        var source = new OlSourceVector({
          features: [startMarker],
        });
        var style;
        if (that.activeMenu != "0") {
          let src;
          switch (that.activeMenu) {
            case "1":
              src = "../../../static/aoa.png";
              break;
            case "2":
              src = "../../../static/smoke.png";
              break;
            case "3":
              src = "../../../static/alarm.png";
              break;
            case "5":
              src = "../../../static/camera.png";
              break;
            default:
              break;
          }
          style = new OlStyleStyle({
            image: new OlStyleIcon({
              anchor: [0.5, 1],
              src: src,
              scale: 1,
            }),
            //设置图片下面显示的字体样式和内容
            text: new Text({
              text: alias,
              font: "12px font-size",
              fill: new Fill({
                color: "red",
              }),
              offsetY: 10, //文字偏移量
            }),
          });
        } else {
          if (info.type == 2) {
            style = new OlStyleStyle({
              image: new OlStyleIcon({
                anchor: [0.5, 1],
                src: "../../../static/beacon_sos.png",
                scale: 1,
              }),
              //设置图片下面显示的字体样式和内容
              text: new Text({
                text: alias + names,
                font: "12px font-size",
                fill: new Fill({
                  color: "red",
                }),
                offsetY: 10, //文字偏移量
              }),
            });
          } else {
            style = new OlStyleStyle({
              image: new OlStyleIcon({
                anchor: [0.5, 1],
                src: that.iconSrc,
                scale: 1,
              }),
              //设置图片下面显示的字体样式和内容
              text: new Text({
                text: alias + names,
                font: "12px font-size",
                fill: new Fill({
                  color: "red",
                }),
                offsetY: 10, //文字偏移量
              }),
            });
          }
        }

        var vectorLayer = new OlLayerVector({
          source: source,
          style: style,
          zIndex: 100,
        });
        map.addLayer(vectorLayer);
        // this.modifyFeature(map, vectorLayer.getSource(), vectorLayer);
        let data = {
          projectid: that.intoProjectid,
          groundid: that.groundid,
          deveui: info.deveui,
          longi: info.x,
          lati: info.y,
          falg: true,
        };
        if (that.activeMenu != "0") {
          let otherData = {
            projectid: that.intoProjectid,
            groundid: that.groundid,
            deveui: info.deveui,
            devtype: that.activeMenu,
            longi: info.x,
            lati: info.y,
            falg: true,
          };
          updateDevOtherPosOne(
            otherData,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              that.$message({
                message: that.$t("Building.Layoutsuccessful"),
                type: "success",
              });
              that.totalArrange -= 1;
              if (that.arrangeData.length == 0 && that.currentPage2 > 1) {
                that.menuClick(that.activeMenu, that.currentPage2 - 1);
              }
            } else {
              that.$message({
                message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                type: "error",
              });
            }
          });
        } else {
          if (that.intoProjectType == 1) {
            updateBeaconPosOne(
              data,
              that.tenantkey_A,
              that.tenantid_A,
              that.userName
            ).then((res) => {
              if (res.code == 1001) {
                that.$message({
                  message: that.$t("Building.Layoutsuccessful"),
                  type: "success",
                });
                that.totalArrange -= 1;
                if (that.arrangeData.length == 0 && that.currentPage2 > 1) {
                  that.getBeaconPos(that.intoProjectid, that.currentPage2 - 1);
                }
              } else {
                that.$message({
                  message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                  type: "error",
                });
              }
            });
          } else {
            updateDevListPosOne(
              data,
              that.tenantkey_A,
              that.tenantid_A,
              that.userName
            ).then((res) => {
              if (res.code == 1001) {
                that.$message({
                  message: that.$t("Building.Layoutsuccessful"),
                  type: "success",
                });
                that.totalArrange -= 1;
                if (that.arrangeData.length == 0 && that.currentPage2 > 1) {
                  that.getGatewayPos(that.intoProjectid, that.currentPage2 - 1);
                }

                //移动完成重新设置该点xy信息
                // startMarker.set("xy", [
                //   e.mapBrowserEvent.coordinate[0],
                //   e.mapBrowserEvent.coordinate[1]
                // ]);
              } else {
                that.$message({
                  message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                  type: "error",
                });
              }
            });
          }
        }

        //从表格里暂时删除选中布置的设备
        if (this.$store.state.intoProjectType == 1) {
          let index;
          if (that.activeMenu != "0") {
            for (let i = 0; i < that.arrangeData.length; i++) {
              if (that.selectArrangeData.deveui == that.arrangeData[i].deveui) {
                index = i;
              }
            }
          } else {
            for (let i = 0; i < that.arrangeData.length; i++) {
              if (
                that.selectArrangeData.beaconid == that.arrangeData[i].beaconid
              ) {
                index = i;
              }
            }
          }

          that.arrangeData.splice(index, 1);
          // that.totalArrange -= 1;
          that.selectArrangeData = ""; //添加一个后就置空
        } else if (this.$store.state.intoProjectType == 2) {
          let index;
          for (let i = 0; i < that.arrangeData.length; i++) {
            if (that.selectArrangeData.deveui == that.arrangeData[i].deveui) {
              index = i;
            }
          }
          that.arrangeData.splice(index, 1);
          that.selectArrangeData = ""; //添加一个后就置空
        }
      }
    },

    //拖拽
    modifyFeature(map, source, layer) {
      var that = this;
      let layerList = [];
      let arr = that.map.getLayers().getArray().slice();
      arr.forEach((item) => {
        if (that.isFenceVectorLayer(item)) {
          return;
        }
        // 跳过底图等非矢量图层
        if (item && item.values_ && item.values_.wrapX == false) {
          return;
        }
        const values = that.getLayerFirstFeatureValues(item);
        if (values && !values.name) {
          layerList.push(item);
        }
      });

      var translate1 = new Translate({
        layers: layerList,
        source: source,
      });

      // this.featureModify = new Modify({
      //   layers: layerList,
      //   source: source,
      // });
      map.addInteraction(translate1);
      let old = "";
      let oldFeature = "";
      //选中点相关线集合
      let lines = [];
      //选中点相关线的坐标集合
      let xy = [];
      let currentFeature = "";
      let differX = 0,
        differY = 0;

      //开始移动
      translate1.on("translatestart", (e) => {
        let list = that.map.getLayers().getArray();
        //获取选中的点信息 用于判断线的移动端点
        let feature = e.features.array_[0].values_;
        if (feature.xy) {
          differX = e.coordinate[0] - feature.xy[0];
          differY = e.coordinate[1] - feature.xy[1];
        }
        currentFeature = e.features.array_[0];
        oldFeature = feature;
        let LayerArrays = [];
        //获选中点相关的线集合
        list.forEach((item) => {
          if (
            !item.getSource().image_ &&
            item.getSource().getFeatures()[0].values_
          ) {
            if (feature.id) {
              if (
                item.getSource().getFeatures()[0].values_.perid ===
                  feature.id ||
                item.getSource().getFeatures()[0].values_.subid === feature.id
              ) {
                LayerArrays.push(item);
              }
            }
            if (feature.deveui) {
              if (
                item.getSource().getFeatures()[0].values_.perid ===
                  feature.deveui ||
                item.getSource().getFeatures()[0].values_.subid ===
                  feature.deveui
              ) {
                LayerArrays.push(item);
              }
            }
          }
        });
        old = e.mapBrowserEvent.coordinate[0];
        lines = LayerArrays;
        //获取线的坐标集合
        lines.forEach((item, index) => {
          const flatCoordinates = item
            .getSource()
            .getFeatures()[0]
            .getGeometry().flatCoordinates;
          //为了判断端点移动 线需要移动的端点坐标设为0
          if (
            flatCoordinates[0] === oldFeature.xy[0] &&
            flatCoordinates[1] === oldFeature.xy[1]
          ) {
            xy.push([0, 0, flatCoordinates[2], flatCoordinates[3]]);
          }
          if (
            flatCoordinates[2] === oldFeature.xy[0] &&
            flatCoordinates[3] === oldFeature.xy[1]
          ) {
            xy.push([flatCoordinates[0], flatCoordinates[1], 0, 0]);
          }
        });
      });
      //移动中
      translate1.on("translating", function (e) {
        //遍历该点的相关线
        lines.forEach((item, index) => {
          //移动线，端点坐标为0的就设置为移动中的坐标
          item
            .getSource()
            .getFeatures()[0]
            .getGeometry()
            .setCoordinates([
              [
                xy[index][0] == 0
                  ? e.mapBrowserEvent.coordinate[0] - differX
                  : xy[index][0],
                xy[index][1] == 0
                  ? e.mapBrowserEvent.coordinate[1] - differY
                  : xy[index][1],
              ],
              [
                xy[index][2] == 0
                  ? e.mapBrowserEvent.coordinate[0] - differX
                  : xy[index][2],
                xy[index][3] == 0
                  ? e.mapBrowserEvent.coordinate[1] - differY
                  : xy[index][3],
              ],
            ]);
        });
      });

      //移动结束
      translate1.on("translateend", function (e) {
        // if (window.event.ctrlKey) return;
        //没有移动点就不执行
        if (old === e.mapBrowserEvent.coordinate[0]) {
          old = "";
          lines = [];
          oldFeature = "";
          xy = [];
          return;
        }
        const loading = that.$loading({
          lock: true,
          text: "loading",
          spinner: "el-icon-loading",
          background: "rgba(256, 256, 256, 0.7)",
        });
        let moveTimes = 0;
        function updatePoints() {
          moveTimes += 1;
          let clearMarker = true;
          let data = {
            groundid: that.groundid,
            pointid:
              e.features.array_[0].values_.id ||
              e.features.array_[0].values_.features[0].values_.id,
            nodeX: e.mapBrowserEvent.coordinate[0] - differX,
            nodeY: e.mapBrowserEvent.coordinate[1] - differY,
          };
          // return;
          setTimeout(() => {
            if (clearMarker) {
              that.$message({
                message: that.$t("floormanagement.Requesttimedout"),
                type: "warning",
              });
              that.clearArranges();
              loading.close();
            }
          }, 5000);
          updatePoint(
            data,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              clearMarker = false;
              moveTimes = 0;
              that.$message({
                message: that.$t("Building.Layoutsuccessful"),
                type: "success",
              });
              //移动完成重新设置该点xy信息
              currentFeature.set("xy", [
                e.mapBrowserEvent.coordinate[0] - differX,
                e.mapBrowserEvent.coordinate[1] - differY,
              ]);
              setTimeout(() => {
                loading.close();
              }, 500);
            } else {
              if (moveTimes <= 3) {
                updatePoints();
              } else {
                that.$message({
                  message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                  type: "error",
                });
                that.clearArranges();
                loading.close();
              }
            }
          });
        }
        function updateBeaconPosOnes() {
          let clearMarker = true;
          moveTimes += 1;
          let data = {
            projectid: that.intoProjectid,
            groundid: that.groundid,
            deveui:
              e.features.array_[0].values_.deveui ||
              e.features.array_[0].values_.features[0].values_.deveui,
            longi: e.mapBrowserEvent.coordinate[0] - differX,
            lati: e.mapBrowserEvent.coordinate[1] - differY,
            falg: true,
          };
          setTimeout(() => {
            if (clearMarker) {
              that.$message({
                message: that.$t("floormanagement.Requesttimedout"),
                type: "warning",
              });
              that.clearArranges();

              loading.close();
            }
          }, 5000);

          if (e.features.array_[0].values_.devtype) {
            data.devtype = e.features.array_[0].values_.devtype;
            updateDevOtherPosOne(
              data,
              that.tenantkey_A,
              that.tenantid_A,
              that.userName
            ).then((res) => {
              if (res.code == 1001) {
                clearMarker = false;
                setTimeout(() => {
                  loading.close();
                }, 500);
                moveTimes = 0;
                that.$message({
                  message: that.$t("Building.Layoutsuccessful"),
                  type: "success",
                });
                //移动完成重新设置该点xy信息
                currentFeature.set("xy", [
                  e.mapBrowserEvent.coordinate[0] - differX,
                  e.mapBrowserEvent.coordinate[1] - differY,
                ]);
              } else {
                if (moveTimes <= 3) {
                  updateBeaconPosOnes();
                } else {
                  loading.close();
                  that.$message({
                    message:
                      that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                    type: "error",
                  });

                  that.clearArranges();
                }
              }
            });
          } else {
            if (that.intoProjectType == 1) {
              updateBeaconPosOne(
                data,
                that.tenantkey_A,
                that.tenantid_A,
                that.userName
              ).then((res) => {
                if (res.code == 1001) {
                  clearMarker = false;
                  setTimeout(() => {
                    loading.close();
                  }, 500);
                  moveTimes = 0;
                  that.$message({
                    message: that.$t("Building.Layoutsuccessful"),
                    type: "success",
                  });
                  //移动完成重新设置该点xy信息
                  currentFeature.set("xy", [
                    e.mapBrowserEvent.coordinate[0] - differX,
                    e.mapBrowserEvent.coordinate[1] - differY,
                  ]);
                } else {
                  if (moveTimes <= 3) {
                    updateBeaconPosOnes();
                  } else {
                    loading.close();
                    that.$message({
                      message:
                        that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                      type: "error",
                    });

                    that.clearArranges();
                  }
                }
              });
            } else {
              updateDevListPosOne(
                data,
                that.tenantkey_A,
                that.tenantid_A,
                that.userName
              ).then((res) => {
                if (res.code == 1001) {
                  clearMarker = false;
                  setTimeout(() => {
                    loading.close();
                  }, 500);
                  moveTimes = 0;
                  that.$message({
                    message: that.$t("Building.Layoutsuccessful"),
                    type: "success",
                  });
                  //移动完成重新设置该点xy信息
                  currentFeature.set("xy", [
                    e.mapBrowserEvent.coordinate[0] - differX,
                    e.mapBrowserEvent.coordinate[1] - differY,
                  ]);
                } else {
                  if (moveTimes <= 3) {
                    updateBeaconPosOnes();
                  } else {
                    loading.close();
                    that.$message({
                      message:
                        that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                      type: "error",
                    });

                    that.clearArranges();
                  }
                }
              });
            }
          }
        }

        if (!that.isInsideMap(e.mapBrowserEvent.coordinate[0] - differX, e.mapBrowserEvent.coordinate[1] - differY)) {
          // 超出地图，重新加载
          that.$message({
            message: that.$t("floormanagement.Beyondthemap"),
            type: "warning",
          });
          that.clearArranges();
          setTimeout(() => {
            loading.close();
          }, 500);
          return;
        }
        if (
          (e.features.array_[0].values_ &&
            e.features.array_[0].values_.point) ||
          (e.features.array_[0].values_.features &&
            e.features.array_[0].values_.features[0].values_ &&
            e.features.array_[0].values_.features[0].values_.point)
        ) {
          updatePoints();
        }
        if (
          (e.features.array_[0].values_ &&
            e.features.array_[0].values_.alias) ||
          (e.features.array_[0].values_.features &&
            e.features.array_[0].values_.features[0].values_ &&
            e.features.array_[0].values_.features[0].values_.alias)
        ) {
          updateBeaconPosOnes();
        }
        old = "";
        lines = [];
        oldFeature = "";
        xy = [];
        currentFeature.set("xy", [
          e.mapBrowserEvent.coordinate[0],
          e.mapBrowserEvent.coordinate[1],
        ]);
      });
    },
    delNear(feature, menu_overlay1) {
      var that = this;
      if (
        (this.$store.state.userInfo.prionum == 5 && this.delprio == 2) ||
        (this.$store.state.userInfo.prionum == 4 && this.delprio == 2)
      ) {
        that.$message({
          message: that.$t("warning.permissiondelete"),
          type: "warning",
        });
        return;
      }
      this.removeClick();
      delPointNearByPointid(
        {
          groundid: that.groundid,
          pointid: feature.values_.id,
        },
        that.tenantkey_A,
        that.tenantid_A,
        that.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.$message({
            message: that.$t("buildingmanagement.deletesuccess"),
            type: "success",
          });
          let list = that.map.getLayers().getArray();
          for (let i = 0; i < list.length; i++) {
            const item = list[i];
            if (that.shouldRemoveVectorLayer(item)) {
              that.map.removeLayer(item);
              i--;
            }
          }
          that.addSubPolygon();
          that.getArrangeBeaconPos(that.intoProjectid);
          that.renderIndoorFences2d();
        } else {
          that.$message({
            message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
            type: "error",
          });
        }
        menu_overlay1.setPosition(undefined);
      });
    },
    getLayerFirstFeatureValues(layer) {
      if (!layer || typeof layer.getSource !== "function") {
        return null;
      }
      const source = layer.getSource();
      if (!source || typeof source.getFeatures !== "function") {
        return null;
      }
      const features = source.getFeatures();
      if (!features || !features.length || !features[0]) {
        return null;
      }
      const feature = features[0];
      if (feature.values_) {
        return feature.values_;
      }
      if (typeof feature.getProperties === "function") {
        return feature.getProperties();
      }
      return null;
    },
    showLines() {
      var that = this;
      if (this.isShowLines) {
        that.isShowLines = !that.isShowLines;
        let arr = that.map.getLayers().getArray().slice();
        for (let i = 0; i < arr.length; i++) {
          // name删除线，id删除点；空图层 / 底图 / 围栏层跳过
          const values = that.getLayerFirstFeatureValues(arr[i]);
          if (
            values &&
            (values.name || values.id) &&
            !that.isFenceVectorLayer(arr[i])
          ) {
            that.map.removeLayer(arr[i]);
          }
        }
      } else {
        that.isShowLines = !that.isShowLines;
        let arr = that.map.getLayers().getArray().slice();
        for (let i = 0; i < arr.length; i++) {
          const values = that.getLayerFirstFeatureValues(arr[i]);
          if (values && values.id && !that.isFenceVectorLayer(arr[i])) {
            that.map.removeLayer(arr[i]);
          }
        }
        that.addSubPolygon();
      }
    },

    //右键菜单
    mapRightClick(map) {
      var that = this;
      var menu_overlay = new Overlay({
        element: this.$refs.contextmenu_container,
        positioning: "top-left",
        offset: [8, 8],
        autoPan: { margin: 16, animation: { duration: 200 } },
      });
      var menu_overlay1 = new Overlay({
        element: this.$refs.polygonMenu,
        positioning: "top-left",
        offset: [8, 8],
        autoPan: { margin: 16, animation: { duration: 200 } },
      });
      map.addOverlay(menu_overlay);
      map.addOverlay(menu_overlay1);
      this.ctxMenuOverlays = [menu_overlay, menu_overlay1];
      $(map.getViewport()).on("contextmenu", function (event) {
        event.preventDefault();
        that.removeClick();
        // 书写事件触发后的函数
        var pixel = map.getEventPixel(event.originalEvent);
        var feature = map.forEachFeatureAtPixel(pixel, function (feature) {
          return feature;
        });
        if (feature) {
          var coordinate = map.getEventCoordinate(event.originalEvent);
          //右键非信标
          if (feature.values_.point) {
            // if (that.currentAdj && that.currentAdj.values_.point) {
            menu_overlay1.setPosition(coordinate);
            $("#polygonMenu-closer").on("click", function (event) {
              //移除之前添加的事件 防止多次添加
              that.removeClick();
              event.preventDefault();
              menu_overlay1.setPosition(undefined);
            }); // 点击关闭的按钮
            $("#delPolygon").on("click", function () {
              that.delPolygon(feature, menu_overlay1);
              // menu_overlay1.setPosition(undefined);
            }); //点击删除
            $("#editNear").on("click", function () {
              that.delNear(feature, menu_overlay1);
              // menu_overlay1.setPosition(undefined);
            }); //点击删除
          }
          if (feature.values_.x && feature.values_.alias) {
            that.menuTitle = feature.values_.alias || feature.values_.deveui || "";
            if (
              feature.values_.type == 1 && feature.values_.clockin == 2
            ) {
              that.clock = true;
              that.caecelClock = false;
            } else if (
              feature.values_.type == 1 && feature.values_.clockin == 1
            ) {
              that.caecelClock = true;
              that.clock = false;
            } else {
              that.caecelClock = false;
              that.clock = false;
            }

            if (
              (feature.values_.tranche == "" ||
                feature.values_.tranche == null) &&
              !feature.values_.devtype
            ) {
              that.show1 = true;
              that.showBeacon = false;
            } else {
              that.show1 = false;
              that.showBeacon = true;
            }
            if (feature.values_.devtype) {
              that.showOther = true;
            } else {
              that.showOther = false;
            }
            that.pointLists.forEach((item) => {
              if (item.pointid == feature.values_.deveui) {
                if (item.list.length > 0) {
                  that.clearBeaconList = true;
                } else {
                  that.clearBeaconList = false;
                }
              }
            });

            menu_overlay.setPosition(coordinate);
            $("#popup-closer").on("click", function (event) {
              that.removeClick();
              event.preventDefault();
              menu_overlay.setPosition(undefined);
            }); // 点击关闭的按钮
            $("#del").on("click", function () {
              that.delFeature(feature, menu_overlay);
            }); //点击删除

            $("#calculatingDistance").on("click", function () {
              that.calculatingDistance(feature, menu_overlay);
            }); //点击计算距离
            $("#edit").on("click", function () {
              that.editFeature(feature, menu_overlay);
            }); //点击编辑
            $("#cancelNearList").on("click", function () {
              that.cancelNearList(feature, menu_overlay);
            }); //点击删除相邻信标
            $("#setClock").on("click", function () {
              that.setClock(feature, menu_overlay);
            }); //点击设为打卡点
            $("#cancelClock").on("click", function () {
              that.cancelClock(feature, menu_overlay);
            }); //取消打卡点
            $("#setTranche").on("click", function () {
              that.updateTranche(feature, menu_overlay);
            }); //点击设置区域
            $("#setAdjoinBeacon").on("click", function () {
              that.setAdjoinBeacon(feature, menu_overlay);
            });
            $("#setArea").on("click", function () {
              that.setArea(feature, menu_overlay);
            });
          }
        }
      });
    },
    closeCtxMenus(event) {
      if (!event.target.closest(".map-ctx-item")) return;
      (this.ctxMenuOverlays || []).forEach((overlay) =>
        overlay.setPosition(undefined)
      );
    },
    removeClick() {
      $(
        "#edit, #del, #delPolygon, #setClock, #setArea, #cancelClock, #cancelNearList, #setTranche, #setAdjoinBeacon, #editNear, #calculatingDistance, #popup-closer, #polygonMenu-closer"
      ).off("click");
    },
    updateTrancheCancel() {
      this.trancheShow = false;
      this.menu_overlay.setPosition(undefined);
    },
    closeTranche() {
      this.updateTrancheCancel();
      this.removeClick();
    },
    //绑定区域
    updateTrancheTrue(TrancheDatas) {
      let e = this.temE;
      var that = this;
      this.loading = true;
      let alias = e.values_.alias;
      switch (that.showOption) {
        case 1:
          alias = e.values_.alias;
          break;
        case 2:
          alias = e.values_.major + "/" + e.values_.minor;
          break;
        case 3:
          alias =
            parseInt(e.values_.major, 16) + "/" + parseInt(e.values_.minor, 16);
          break;
        default:
          break;
      }
      if (that.TrancheDatas.devtype) {
        let data = {
          tranche: that.TrancheDatas.tranche,
          deveui: that.TrancheDatas.beaconids,
        };
        updateDevOtherTranche(
          data,
          that.tenantkey_A,
          that.tenantid_A,
          that.userName
        ).then((res) => {
          if (res.code == 1001) {
            let src;
            switch (that.TrancheDatas.devtype) {
              case 1:
                src = "../../../static/aoa.png";
                break;
              case 2:
                src = "../../../static/smoke.png";
                break;
              case 3:
                src = "../../../static/alarm.png";
                break;
              case 5:
                src = "../../../static/camera.png";
                break;
              default:
                break;
            }
            e.values_.tranche = that.TrancheDatas.tranche;
            var found = "";
            if (e.values_.tranche) {
              found = that.setTrancheList.find(function (item) {
                return item.name == that.TrancheDatas.tranche;
              });
              if (found) {
                e.values_.tranche = found.name;
              }
            }

            var names = "";
            if (that.showOption == 4) {
              names = found.name ? "/" + found.name : "";
            }
            e.setStyle(
              new OlStyleStyle({
                image: new OlStyleIcon({
                  anchor: [0.5, 1],
                  src: src,
                  scale: 1,
                }),
                // 设置图片下面显示字体的样式和内容
                text: new Text({
                  text: alias + names, // 添加文字描述
                  font: "12px font-size", // 设置字体大小
                  fill: new Fill({
                    // 设置字体颜色
                    color: "blue",
                  }),
                  offsetY: 10, // 设置文字偏移量
                }),
              })
            );
            that.$message({
              message: that.$t("beacon.assinsuccess"),
              type: "success",
            });
            that.loading = false;
            that.menu_overlay.setPosition(undefined);
          }
          that.trancheShow = false;
        });
      } else {
        let trancheDatas1 = {
          groundid: that.groundid,
          tranche: that.TrancheDatas.tranche,
          deveui: that.TrancheDatas.beaconids,
        };
        if (that.$store.state.intoProjectType == 1) {
          updateBeaconTranche(
            trancheDatas1,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              e.values_.tranche = that.TrancheDatas.tranche;
              var found = "";
              if (e.values_.tranche) {
                found = that.setTrancheList.find(function (item) {
                  return item.name == that.TrancheDatas.tranche;
                });
                if (found) {
                  e.values_.tranche = found.name;
                }
              }
              var names = "";
              if (that.showOption == 4) {
                names = found.name ? "/" + found.name : "";
              }

              if (that.intoProjectType == 1) {
                e.setStyle(
                  new OlStyleStyle({
                    image: new OlStyleIcon({
                      anchor: [0.5, 1],
                      src:
                        e.values_.clockin == 1
                          ? "../../../static/clock.png"
                          : e.values_.type == 1
                          ? "../../../static/beacon.png"
                          : "../../../static/sos.png",
                      scale: 1,
                    }),
                    // 设置图片下面显示字体的样式和内容
                    text: new Text({
                      text: alias + names, // 添加文字描述
                      font: "12px font-size", // 设置字体大小
                      fill: new Fill({
                        // 设置字体颜色
                        color: "blue",
                      }),
                      offsetY: 10, // 设置文字偏移量
                    }),
                  })
                );
              } else if (that.intoProjectType == 2) {
                alias = e.values_.alias;
                e.setStyle(
                  new OlStyleStyle({
                    image: new OlStyleIcon({
                      anchor: [0.5, 1],
                      src:
                        e.values_.clockin == 1
                          ? "../../../static/clock.png"
                          : "../../../static/gateway.png",
                      scale: 1,
                    }),
                    // 设置图片下面显示字体的样式和内容
                    text: new Text({
                      text: alias + names, // 添加文字描述
                      font: "12px font-size", // 设置字体大小
                      fill: new Fill({
                        // 设置字体颜色
                        color: "blue",
                      }),
                      offsetY: 10, // 设置文字偏移量
                    }),
                  })
                );
              }

              that.$message({
                message: that.$t("beacon.assinsuccess"),
                type: "success",
              });
              that.loading = false;
              that.menu_overlay.setPosition(undefined);
            } else {
              that.$message({
                message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                type: "error",
              });
              that.loading = false;
            }

            that.trancheShow = false;
          });
        }
        if (that.$store.state.intoProjectType == 2) {
          alias = e.values_.alias;
          updateDevListTranche(
            trancheDatas1,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              e.values_.tranche = that.TrancheDatas.tranche;
              var found = "";
              if (e.values_.tranche) {
                found = that.setTrancheList.find(function (item) {
                  return item.name == that.TrancheDatas.tranche;
                });
                if (found) {
                  e.values_.tranche = found.name;
                }
              }
              var names = "";
              if (that.showOption == 4) {
                names = found.name ? "/" + found.name : "";
              }
              e.setStyle(
                new OlStyleStyle({
                  image: new OlStyleIcon({
                    anchor: [0.5, 1],
                    src:
                      e.values_.clockin == 1
                        ? "../../../static/clock.png"
                        : "../../../static/beacon.png",
                    scale: 1,
                  }),
                  // 设置图片下面显示字体的样式和内容
                  text: new Text({
                    text: alias + names, // 添加文字描述
                    font: "12px font-size", // 设置字体大小
                    fill: new Fill({
                      // 设置字体颜色
                      color: "blue",
                    }),
                    offsetY: 10, // 设置文字偏移量
                  }),
                })
              );
              that.$message({
                message: that.$t("beacon.assinsuccess"),
                type: "success",
              });
              that.loading = false;
              that.menu_overlay.setPosition(undefined);
            } else {
              that.$message({
                message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                type: "error",
              });
              that.loading = false;
            }

            that.trancheShow = false;
          });
        }
      }
    },
    //解绑区域
    removeTranche(e, menu_overlay) {
      this.removeClick();
      this.menu_overlay = menu_overlay;
      let that = this;
      this.$confirm(
        that.$t("floormanagement.releasezone"),
        that.$t("Building.tips"),
        {
          customClass: "device-message-box",
          confirmButtonClass: "device-message-confirm",
          cancelButtonClass: "device-message-cancel",
          roundButton: false,
          confirmButtonText: that.$t("terminal.confirm"),
          cancelButtonText: that.$t("terminal.cancel"),
          type: "warning",
        }
      )
        .then(() => {
          let alias;
          switch (that.showOption) {
            case 1:
              alias = e.values_.alias;
              break;
            case 2:
              alias = e.values_.major + "/" + e.values_.minor;
              break;
            case 3:
              alias =
                parseInt(e.values_.major, 16) +
                "/" +
                parseInt(e.values_.minor, 16);
              break;
            default:
              break;
          }
          if (e.values_.devtype) {
            let data = {
              deveui: e.values_.deveui,
              tranchid: "",
            };
            updateDevOtherTranche(
              data,
              that.tenantkey_A,
              that.tenantid_A,
              that.userName
            ).then((res) => {
              if (res.code == 1001) {
                let src;
                switch (e.values_.devtype) {
                  case 1:
                    src = "../../../static/aoa.png";
                    break;
                  case 2:
                    src = "../../../static/smoke.png";
                    break;
                  case 3:
                    src = "../../../static/alarm.png";
                    break;
                  case 5:
                    src = "../../../static/camera.png";
                    break;
                  default:
                    break;
                }
                e.values_.tranche = "";
                e.values_.tranchid = "";
                e.setStyle(
                  new OlStyleStyle({
                    image: new OlStyleIcon({
                      anchor: [0.5, 1],
                      src: src,
                      scale: 1,
                    }),
                    // 设置图片下面显示字体的样式和内容
                    text: new Text({
                      text: alias, // 添加文字描述
                      font: "12px font-size", // 设置字体大小
                      fill: new Fill({
                        // 设置字体颜色
                        color: "blue",
                      }),
                      offsetY: 10, // 设置文字偏移量
                    }),
                  })
                );
                that.$message({
                  message: that.$t("floormanagement.Releasesucceeded"),
                  type: "success",
                });
                that.loading = false;

                that.menu_overlay.setPosition(undefined);
              }
            });
          } else {
            let trancheDatas1 = {
              deveui: e.values_.deveui,
              tranchid: "",
            };
            if (that.$store.state.intoProjectType == 1) {
              updateBeaconTranche(
                trancheDatas1,
                that.tenantkey_A,
                that.tenantid_A,
                that.userName
              ).then((res) => {
                if (res.code == 1001) {
                  e.values_.tranche = "";
                  e.values_.tranchid = "";
                  e.setStyle(
                    new OlStyleStyle({
                      image: new OlStyleIcon({
                        anchor: [0.5, 1],
                        src:
                          e.values_.clockin == 1
                            ? "../../../static/clock.png"
                            : e.values_.type == 1
                            ? "../../../static/beacon.png"
                            : "../../../static/sos.png",
                        scale: 1,
                      }),
                      // 设置图片下面显示字体的样式和内容
                      text: new Text({
                        text: alias, // 添加文字描述
                        font: "12px font-size", // 设置字体大小
                        fill: new Fill({
                          // 设置字体颜色
                          color: "blue",
                        }),
                        offsetY: 10, // 设置文字偏移量
                      }),
                    })
                  );
                  that.$message({
                    message: that.$t("floormanagement.Releasesucceeded"),
                    type: "success",
                  });
                  that.loading = false;

                  that.menu_overlay.setPosition(undefined);
                } else {
                  that.$message({
                    message:
                      that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                    type: "error",
                  });
                  that.loading = false;
                }
              });
            }
            if (this.$store.state.intoProjectType == 2) {
              updateDevListTranche(
                trancheDatas1,
                this.tenantkey_A,
                this.tenantid_A,
                this.userName
              ).then((res) => {
                if (res.code == 1001) {
                  e.values_.tranche = "";
                  e.values_.tranchid = "";
                  e.setStyle(
                    new OlStyleStyle({
                      image: new OlStyleIcon({
                        anchor: [0.5, 1],
                        src:
                          e.values_.clockin == 1
                            ? "../../../static/clock.png"
                            : "../../../static/beacon.png",
                        scale: 1,
                      }),
                      // 设置图片下面显示字体的样式和内容
                      text: new Text({
                        text: alias, // 添加文字描述
                        font: "12px font-size", // 设置字体大小
                        fill: new Fill({
                          // 设置字体颜色
                          color: "blue",
                        }),
                        offsetY: 10, // 设置文字偏移量
                      }),
                    })
                  );
                  that.$message({
                    message: that.$t("floormanagement.Releasesucceeded"),
                    type: "success",
                  });
                  that.loading = false;

                  that.menu_overlay.setPosition(undefined);
                } else {
                  that.$message({
                    message:
                      that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                    type: "error",
                  });
                  that.loading = false;
                }
              });
            }
          }
        })
        .catch(() => {
          this.menu_overlay.setPosition(undefined);
          this.removeClick();
        });
    },

    // 布置右键设置区域
    updateTranche(e, menu_overlay) {
      this.removeClick();
      this.menu_overlay = menu_overlay;
      let that = this;
      this.setTrancheList = [];
      if (e.values_.tranche) {
        this.TrancheDatas.tranche = e.values_.tranche;
      } else {
        this.TrancheDatas.tranche = "";
      }
      this.TrancheDatas.alias = e.values_.alias;
      this.temE = e;
      this.TrancheDatas.beaconids = e.values_.deveui;
      this.TrancheDatas.devtype = e.values_.devtype;
      let dataPosition = {
        site: true,
        groundid: this.groundid,
        projectid:
          this.contrForPrionum == 5
            ? this.$store.state.projectid
            : this.$store.state.intoProjectid,
      };
      getTranche(
        dataPosition,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.setTrancheList = res.data;
          that.trancheShow = true;
        } else {
          that.$message({
            message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
            type: "error",
          });
        }
      });
    },
    // 设置打卡点
    setClock(e, menu_overlay) {
      this.removeClick();
      this.menu_overlay = menu_overlay;
      var that = this;
      this.$confirm(
        that.$t("floormanagement.tippp"),
        that.$t("Building.tips"),
        {
          customClass: "device-message-box",
          confirmButtonClass: "device-message-confirm",
          cancelButtonClass: "device-message-cancel",
          roundButton: false,
          confirmButtonText: that.$t("terminal.confirm"),
          cancelButtonText: that.$t("terminal.cancel"),
          type: "warning",
        }
      )
        .then(() => {
          let data = {
            deveui: e.values_.deveui,
            clockin: 1,
          };
          let alias = e.values_.alias;
          var names = "";
          if (that.showOption == 4) {
            names = e.values_.tranche ? "/" + e.values_.tranche : "";
          }
          switch (that.showOption) {
            case 1:
              alias = e.values_.alias;
              break;
            case 2:
              alias = e.values_.major + "/" + e.values_.minor;
              break;
            case 3:
              alias =
                parseInt(e.values_.major, 16) +
                "/" +
                parseInt(e.values_.minor, 16);
              break;
            default:
              break;
          }
          if (this.$store.state.intoProjectType == 1) {
            updateClockin(
              data,
              this.tenantkey_A,
              this.tenantid_A,
              this.userName
            ).then((res) => {
              if (res.code == 1001) {
                e.values_.clockin = 1;

                e.setStyle(
                  new OlStyleStyle({
                    image: new OlStyleIcon({
                      anchor: [0.5, 1],
                      src: "../../../static/clock.png",
                      scale: 1,
                    }),
                    // 设置图片下面显示字体的样式和内容
                    text: new Text({
                      text: alias + names, // 添加文字描述
                      font: "12px font-size", // 设置字体大小
                      fill: new Fill({
                        // 设置字体颜色
                        color: "blue",
                      }),
                      offsetY: 10, // 设置文字偏移量
                    }),
                  })
                );
                that.$message({
                  message: that.$t("floormanagement.tippp1"),
                  type: "success",
                });
                that.menu_overlay.setPosition(undefined);
              } else {
                that.$message({
                  message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                  type: "error",
                });
              }
            });
          }
          if (this.$store.state.intoProjectType == 2) {
            updateDevListToGwClockin(
              data,
              this.tenantkey_A,
              this.tenantid_A,
              this.userName
            ).then((res) => {
              if (res.code == 1001) {
                e.values_.clockin = 1;
                e.setStyle(
                  new OlStyleStyle({
                    image: new OlStyleIcon({
                      anchor: [0.5, 1],
                      src: "../../../static/clock.png",
                      scale: 1,
                    }),
                    // 设置图片下面显示字体的样式和内容
                    text: new Text({
                      text: alias + names, // 添加文字描述
                      font: "12px font-size", // 设置字体大小
                      fill: new Fill({
                        // 设置字体颜色
                        color: "blue",
                      }),
                      offsetY: 10, // 设置文字偏移量
                    }),
                  })
                );
                that.$message({
                  message: that.$t("floormanagement.tippp1"),
                  type: "success",
                });
                that.menu_overlay.setPosition(undefined);
              } else {
                that.$message({
                  message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                  type: "error",
                });
              }
            });
          }
        })
        .catch(() => {
          this.menu_overlay.setPosition(undefined);
          this.removeClick();
        });
    },

    cancelNearList(feature, menu_overlay) {
      var that = this;
      if (
        (this.$store.state.userInfo.prionum == 5 && this.delprio == 2) ||
        (this.$store.state.userInfo.prionum == 4 && this.delprio == 2)
      ) {
        that.$message({
          message: that.$t("warning.permissiondelete"),
          type: "warning",
        });
        return;
      }
      that.removeClick();
      that.menu_overlay = menu_overlay;
      that
        .$confirm(
          that.$t("floormanagement.adjacencyrelationship"),
          that.$t("Building.tips"),
          {
            customClass: "device-message-box",
            confirmButtonClass: "device-message-confirm",
            cancelButtonClass: "device-message-cancel",
            roundButton: false,
            confirmButtonText: that.$t("terminal.confirm"),
            cancelButtonText: that.$t("terminal.cancel"),
            type: "warning",
          }
        )
        .then(() => {
          delPointNearByPointid(
            {
              groundid: that.groundid,
              pointid: feature.values_.deveui,
            },
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              that.$message({
                message: that.$t("beacon.deletesuccess"),
                type: "success",
              });
              let list = that.map.getLayers().getArray();
              for (let i = 0; i < list.length; i++) {
                const item = list[i];
                if (that.shouldRemoveVectorLayer(item)) {
                  that.map.removeLayer(item);
                  i--;
                }
              }
              that.addSubPolygon();
              that.getArrangeBeaconPos(that.intoProjectid);
              that.renderIndoorFences2d();
            } else {
              that.$message({
                message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                type: "error",
              });
            }
            menu_overlay.setPosition(undefined);
          });
        })
        .catch(() => {
          this.menu_overlay.setPosition(undefined);
          this.removeClick();
        });
    },
    cancelClock(e, menu_overlay) {
      this.removeClick();
      this.menu_overlay = menu_overlay;
      var that = this;
      that
        .$confirm(that.$t("floormanagement.tippp2"), that.$t("Building.tips"), {
          customClass: "device-message-box",
          confirmButtonClass: "device-message-confirm",
          cancelButtonClass: "device-message-cancel",
          roundButton: false,
          confirmButtonText: that.$t("terminal.confirm"),
          cancelButtonText: that.$t("terminal.cancel"),
          type: "warning",
        })
        .then(() => {
          let data = {
            deveui: e.values_.deveui,
            clockin: 2,
          };
          let alias = e.values_.alias;
          var names = "";
          if (that.showOption == 4) {
            names = e.values_.tranche ? "/" + e.values_.tranche : "";
          }
          switch (that.showOption) {
            case 1:
              alias = e.values_.alias;
              break;
            case 2:
              alias = e.values_.major + "/" + e.values_.minor;
              break;
            case 3:
              alias =
                parseInt(e.values_.major, 16) +
                "/" +
                parseInt(e.values_.minor, 16);
              break;
            default:
              break;
          }
          if (this.$store.state.intoProjectType == 1) {
            updateClockin(
              data,
              this.tenantkey_A,
              this.tenantid_A,
              this.userName
            ).then((res) => {
              if (res.code == 1001) {
                e.values_.clockin = 2;

                e.setStyle(
                  new OlStyleStyle({
                    image: new OlStyleIcon({
                      anchor: [0.5, 1],
                      src: "../../../static//beacon.png",
                      scale: 1,
                    }),
                    // 设置图片下面显示字体的样式和内容
                    text: new Text({
                      text: alias + names, // 添加文字描述
                      font: "12px font-size", // 设置字体大小
                      fill: new Fill({
                        // 设置字体颜色
                        color: "blue",
                      }),
                      offsetY: 10, // 设置文字偏移量
                    }),
                  })
                );

                that.$message({
                  message: that.$t("floormanagement.tippp3"),
                  type: "success",
                });
                that.menu_overlay.setPosition(undefined);
              } else {
                that.$message({
                  message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                  type: "error",
                });
              }
            });
          }
          if (this.$store.state.intoProjectType == 2) {
            updateDevListToGwClockin(
              data,
              this.tenantkey_A,
              this.tenantid_A,
              this.userName
            ).then((res) => {
              if (res.code == 1001) {
                e.values_.clockin = 2;
                e.setStyle(
                  new OlStyleStyle({
                    image: new OlStyleIcon({
                      anchor: [0.5, 1],
                      src: "../../../static/gateway.png",
                      scale: 1,
                    }),
                    // 设置图片下面显示字体的样式和内容
                    text: new Text({
                      text: alias + names, // 添加文字描述
                      font: "12px font-size", // 设置字体大小
                      fill: new Fill({
                        // 设置字体颜色
                        color: "blue",
                      }),
                      offsetY: 10, // 设置文字偏移量
                    }),
                  })
                );
                that.$message({
                  message: that.$t("floormanagement.tippp3"),
                  type: "success",
                });
                that.menu_overlay.setPosition(undefined);
              } else {
                that.$message({
                  message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                  type: "error",
                });
              }
            });
          }
        })
        .catch(() => {
          this.menu_overlay.setPosition(undefined);
          this.removeClick();
        });
    },
    // 设置信标扫描的范围
    setArea(e, menu_overlay) {
      this.removeClick();
      this.menu_overlay = menu_overlay;
      this.radio = e.values_.anglimit;
      this.oldRadio = e.values_.anglimit;
      this.setAreaDeveui = e.values_.deveui;
      this.areaInfo = e;
      this.setAreas = true;
    },
    setAreaCancel() {
      this.setAreas = false;
      this.menu_overlay.setPosition(undefined);
      this.removeClick();
    },
    setAreaTrue() {
      var that = this;
      if (this.radio == this.oldRadio) {
        that.setAreas = false;
        return;
      }
      let data = {
        deveui: this.setAreaDeveui,
        anglimit: this.radio,
      };
      if (this.intoProjectType == 1) {
        updateAnglimit(
          data,
          that.tenantkey_A,
          that.tenantid_A,
          that.userName
        ).then((res) => {
          if (res.code == 1001) {
            that.areaInfo.values_.anglimit = that.radio;
            that.$message({
              message: that.$t("staffmanagement.Setsuccessfully"),
              type: "success",
            });
            that.setAreas = false;
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        });
      } else if (this.intoProjectType == 2) {
        updateDevListToGwAnglimit(
          data,
          that.tenantkey_A,
          that.tenantid_A,
          that.userName
        ).then((res) => {
          if (res.code == 1001) {
            that.areaInfo.values_.anglimit = that.radio;
            that.$message({
              message: that.$t("staffmanagement.Setsuccessfully"),
              type: "success",
            });
            that.setAreas = false;
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        });
      }
    },

    //设置相邻信标
    setAdjoinBeacon(e, menu_overlay) {
      this.removeClick();
      var that = this;
      this.adjoinBeaconInfo = e;
      this.menu_overlay = menu_overlay;
      let data = {
        deveui: e.values_.deveui,
        fortype: "2",
        inallot: "1",
        projectid: this.intoProjectid,
      };
      getBeaconPosList(
        data,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.adjoinBeaconInfo.values_.nearbeacons =
            res.data.list[0].nearbeacons;
          that.adjoinBeaconShow = true;
        } else {
          that.$message({
            message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
            type: "error",
          });
        }
      });
    },

    openAdjoinBeacon() {
      var that = this;
      this.adjoinBeaconData = {
        beaconid: "",
        nearbeacons: "",
      };
      this.adjoinBeaconAlias = "";
      let data = {
        projectid: this.intoProjectid,
        tranche: this.adjoinBeaconInfo.values_.tranche,
        type: this.adjoinBeaconInfo.values_.type,
        inallot: 1,
        inuse: 1,
        workstate: 1,
        groundid: that.groundid,
      };
      getBeaconid(data, this.tenantkey_A, this.tenantid_A, this.userName).then(
        (res) => {
          if (res.code == 1001) {
            that.adjoinBeaconDataList = res.data;
            for (let i = 0; i < that.adjoinBeaconDataList.length; i++) {
              if (
                that.adjoinBeaconDataList[i].beaconid ==
                that.adjoinBeaconInfo.values_.deveui
              ) {
                that.adjoinBeaconDataList.splice(i, 1);
              }
            }
            that.adjoinBeaconAlias = that.adjoinBeaconInfo.values_.alias;
            that.adjoinBeaconData.beaconid =
              that.adjoinBeaconInfo.values_.deveui;
            let adjoinBeaconArr = [];
            if (that.adjoinBeaconInfo.values_.nearbeacons) {
              let userids =
                that.adjoinBeaconInfo.values_.nearbeacons.split(",");
              userids.forEach((item) => {
                adjoinBeaconArr.push(item);
              });
            } else {
              this.userid = [];
            }
            if (adjoinBeaconArr.length > 0) {
              adjoinBeaconArr.forEach((item) => {
                that.adjoinBeacon.push(item);
              });
            }
            that.menu_overlay.setPosition(undefined);
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        }
      );
    },
    setAdjoinBeaconTrue() {
      var that = this;
      this.loading = true;
      if (this.adjoinBeacon.length > 0) {
        for (let i = 0; i < this.adjoinBeacon.length; i++) {
          that.adjoinBeaconData.nearbeacons += this.adjoinBeacon[i] + ",";
        }
        that.adjoinBeaconData.nearbeacons =
          that.adjoinBeaconData.nearbeacons.slice(
            0,
            that.adjoinBeaconData.nearbeacons.length - 1
          );
      } else {
        that.adjoinBeaconData.nearbeacons = "";
      }
      updateNearBeacons(
        this.adjoinBeaconData,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.adjoinBeaconInfo.values_.nearbeacons =
            that.adjoinBeaconData.nearbeacons;
          that.$message({
            message: that.$t("staffmanagement.Setsuccessfully"),
            type: "success",
          });
          that.loading = false;
          that.adjoinBeaconShow = false;
        } else {
          that.$message({
            message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
            type: "error",
          });
          that.loading = false;
          that.adjoinBeaconShow = false;
        }
      });
    },
    updateAdjoinBeaconCancel() {
      this.adjoinBeaconData = {
        beaconid: "",
        nearbeacons: "",
      };
      this.adjoinBeacon = [];
      this.adjoinBeaconShow = false;
      this.menu_overlay.setPosition(undefined);
    },

    closeAdjoinBeacon() {
      this.updateAdjoinBeaconCancel();
      this.removeClick();
    },

    //删除点和图层（跳过非矢量图层，避免 getFeatures 报错）
    delFeatureAndLayer(layer) {
      if (!layer || typeof layer.getSource !== "function") return;
      const source = layer.getSource();
      if (!source || typeof source.getFeatures !== "function") return;
      source.getFeatures().forEach(function (feature) {
        source.removeFeature(feature);
      });
      //删除多边形
      this.map.removeLayer(layer);
    },
    //删除点
    delPolygon(e, menu_overlay) {
      var that = this;
      // 与 delFeature 一致：先记录当前菜单，供 hideCtxMenu 使用
      that.menu_overlay = menu_overlay;
      if (
        (this.$store.state.userInfo.prionum == 5 && this.delprio == 2) ||
        (this.$store.state.userInfo.prionum == 4 && this.delprio == 2)
      ) {
        that.$message({
          message: that.$t("warning.permissiondelete"),
          type: "warning",
        });
        return;
      }
      that
        .$confirm(
          that.$t("floormanagement.Aredelete"),
          that.$t("Building.tips"),
          {
            customClass: "device-message-box",
            confirmButtonClass: "device-message-confirm",
            cancelButtonClass: "device-message-cancel",
            roundButton: false,
            confirmButtonText: that.$t("terminal.confirm"),
            cancelButtonText: that.$t("terminal.cancel"),
            type: "warning",
          }
        )
        .then(() => {
          that.removeClick();
          let LayerArrays = that.map.getLayers().getArray();
          //删除相邻点需要先选中再可以删除
          if (e.values_.id) {
            //遍历所有图层找到匹配feature的图层删除图层
            for (let i = 1; i < LayerArrays.length; i++) {
              const layer = LayerArrays[i];
              const source = layer && layer.getSource && layer.getSource();
              if (!source || typeof source.getFeatures !== "function") continue;
              const features = source.getFeatures();
              if (!features.length || !features[0] || !features[0].values_) continue;
              const v = features[0].values_;
              if (!(v.adj || v.point)) continue;
              const second =
                features[1] && features[1].values_
                  ? JSON.stringify(features[1].values_.id)
                  : "";
              const matchedId = JSON.stringify(v.id) || second;
              if (JSON.stringify(e.values_.id) == matchedId) {
                that.delFeatureAndLayer(layer);
              }
            }
            let data3 = {
              pointid: e.values_.id, //子区域信息编号id
            };
            delPointByPointid(
              data3,
              that.tenantkey_A,
              that.tenantid_A,
              that.userName
            ).then((res) => {
              if (res.code == 1001) {
                that.$message({
                  message: that.$t("buildingmanagement.deletesuccess"),
                  type: "success",
                });
                that.resetNear();
              } else {
                that.$message({
                  message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                  type: "error",
                });
              }
            });
            that.currentAdj = "";
            //隐藏菜单
            that.hideCtxMenu(menu_overlay);
            return;
          } else {
            //没有保存的点删除
            let LayerArrays = that.map.getLayers().getArray();
            //删除相邻点需要先选中再可以删除
            //遍历所有图层找到匹配feature的图层删除图层
            for (let i = 1; i < LayerArrays.length; i++) {
              const layer = LayerArrays[i];
              const source = layer && layer.getSource && layer.getSource();
              if (!source || typeof source.getFeatures !== "function") continue;
              const features = source.getFeatures();
              if (!features.length || !features[0] || !features[0].values_) continue;
              if (
                features[0].values_.point &&
                that.currentAdj &&
                that.currentAdj.ol_uid == features[0].ol_uid
              ) {
                that.delFeatureAndLayer(layer);
              }
            }

            that.currentAdj = "";
            //隐藏菜单
            that.hideCtxMenu(menu_overlay);
            return;
          }
        })
        .catch(() => {
          that.hideCtxMenu(menu_overlay);
          that.removeClick();
        });
    },
    // 安全关闭右键菜单：menu_overlay 初始为空字符串，不能假设它一定是 Overlay
    hideCtxMenu(overlay) {
      const list = [overlay, this.menu_overlay].concat(this.ctxMenuOverlays || []);
      list.forEach(item => {
        if (item && typeof item.setPosition === "function") {
          try {
            item.setPosition(undefined);
          } catch (e) {
            // 已销毁的 Overlay 直接忽略
          }
        }
      });
    },
    // 移除布置点所在图层并关闭菜单
    clearArrangedLayer(layer, overlay) {
      if (layer && layer.getSource) {
        const source = layer.getSource();
        if (source && typeof source.getFeatures === "function") {
          source.getFeatures().forEach(feature => source.removeFeature(feature));
        }
        this.map.removeLayer(layer);
      }
      this.hideCtxMenu(overlay);
    },
    //删除图标
    delFeature(e, menu_overlay) {
      var that = this;
      // 删除路径同样要记录当前菜单，否则 catch 里拿到的是初始空字符串
      that.menu_overlay = menu_overlay;
      if (
        (this.$store.state.userInfo.prionum == 5 && this.delprio == 2) ||
        (this.$store.state.userInfo.prionum == 4 && this.delprio == 2)
      ) {
        that.$message({
          message: that.$t("warning.permissiondelete"),
          type: "warning",
        });
        return;
      }
      that
        .$confirm(
          that.$t("floormanagement.Aredelete"),
          that.$t("Building.tips"),
          {
            customClass: "device-message-box",
            confirmButtonClass: "device-message-confirm",
            cancelButtonClass: "device-message-cancel",
            roundButton: false,
            confirmButtonText: that.$t("terminal.confirm"),
            cancelButtonText: that.$t("terminal.cancel"),
            type: "warning",
          }
        )
        .then(() => {
          that.removeClick();
          let num = -1;
          let LayerArrays = that.map.getLayers().getArray();
          for (let i = 1; i < LayerArrays.length; i++) {
            const layer = LayerArrays[i];
            const source = layer && layer.getSource && layer.getSource();
            if (!source || typeof source.getFeatures !== "function") continue;
            const features = source.getFeatures();
            if (!features.length || !features[0] || !features[0].values_) continue;
            if (
              e.values_.x == features[0].values_.x &&
              e.values_.y == features[0].values_.y
            ) {
              num = i;
              break;
            }
          }
          let data = {
            projectid: that.intoProjectid,
            groundid: that.groundid,
            deveui: e.values_.deveui,
            longi: e.values_.x,
            lati: e.values_.y,
            falg: false,
          };
          if (e.values_.devtype) {
            data.devtype = e.values_.devtype;
            updateDevOtherPosOne(
              data,
              that.tenantkey_A,
              that.tenantid_A,
              that.userName
            ).then((res) => {
              if (res.code == 1001) {
                that.$message({
                  message: that.$t("buildingmanagement.deletesuccess"),
                  type: "success",
                });
                that.clearArrangedLayer(LayerArrays[num], menu_overlay);
                if (that.activeMenu) {
                  that.menuClick(that.activeMenu, that.currentPage2);
                }
                // that.getBeaconPos(that.intoProjectid, that.currentPage2);
                // that.resetNear();
              } else {
                that.$message({
                  message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                  type: "error",
                });
              }
            });
          } else {
            if (that.intoProjectType == 1) {
              updateBeaconPosOne(
                data,
                that.tenantkey_A,
                that.tenantid_A,
                that.userName
              ).then((res) => {
                if (res.code == 1001) {
                  that.$message({
                    message: that.$t("buildingmanagement.deletesuccess"),
                    type: "success",
                  });
                  that.clearArrangedLayer(LayerArrays[num], menu_overlay);
                  that.getBeaconPos(that.intoProjectid, that.currentPage2);
                  that.resetNear();
                } else {
                  that.$message({
                    message:
                      that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                    type: "error",
                  });
                }
              });
            } else {
              updateDevListPosOne(
                data,
                that.tenantkey_A,
                that.tenantid_A,
                that.userName
              ).then((res) => {
                if (res.code == 1001) {
                  that.$message({
                    message: that.$t("buildingmanagement.deletesuccess"),
                    type: "success",
                  });
                  that.clearArrangedLayer(LayerArrays[num], menu_overlay);

                  that.getGatewayPos(that.intoProjectid, that.currentPage2);
                  that.resetNear();
                } else {
                  that.$message({
                    message:
                      that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                    type: "error",
                  });
                }
              });
            }
          }
        })
        .catch(() => {
          that.hideCtxMenu(menu_overlay);
          that.removeClick();
        });
    },

    //计算距离
    calculatingDistance(e, menu_overlay) {
      this.removeClick();
      if (this.glbExtent) {
        this.distanceData.x = Math.round((e.values_.xy[0] - this.glbExtent[0]) * 100);
        this.distanceData.y = Math.round((e.values_.xy[1] - this.glbExtent[1]) * 100);
        this.showDistance = true;
        return;
      }
      this.distanceData.x = Math.round(
        (this.reallength / this.length) * e.values_.xy[0] * 100
      );
      this.distanceData.y = Math.round(
        (this.realwidth / this.width) * e.values_.xy[1] * 100
      );
      this.showDistance = true;
    },
    //编辑图标
    editFeature(e, menu_overlay) {
      this.removeClick();
      this.menu_overlay = menu_overlay;
      this.editFeatureData.alias = e.values_.alias;
      this.editFeatureData.deveui = e.values_.deveui;
      this.editFeatureData.tranche = e.values_.tranche;
      this.editFeatureData.x = e.values_.x;
      this.editFeatureData.y = e.values_.y;

      this.editFeatureData.major = e.values_.major;
      this.editFeatureData.minor = e.values_.minor;
      this.editFeatureData.devtype = e.values_.devtype;

      this.editFeatureInfo = e;
      this.editFeatures = true;
    },
    editFeatureCancel() {
      this.editFeatures = false;

      this.menu_overlay.setPosition(undefined);
      this.removeClick();
    },
    closeEdit() {
      this.editFeatureCancel();
      this.removeClick();
    },
    editFeaturesTrue() {
      var that = this;
      this.editFeatures = false;
      this.editFeatureInfo.values_.alias = this.editFeatureData.alias;
      this.editFeatureInfo.values_.deveui = this.editFeatureData.deveui;
      this.editFeatureInfo.values_.devtype = this.editFeatureData.devtype;
      this.editFeatureInfo.x = this.editFeatureData.x;
      this.editFeatureInfo.y = this.editFeatureData.y;
      let alias = that.editFeatureData.alias;
      switch (that.showOption) {
        case 1:
          alias = that.editFeatureData.alias;
          break;
        case 2:
          alias = that.editFeatureData.major + "/" + that.editFeatureData.minor;
          break;
        case 3:
          alias =
            parseInt(that.editFeatureData.major, 16) +
            "/" +
            parseInt(that.editFeatureData.minor, 16);
          break;
        default:
          break;
      }
      var names = "";
      if (that.showOption == 4) {
        names = this.editFeatureData.tranche
          ? "/" + this.editFeatureData.tranche
          : "";
      }
      if (this.editFeatureData.devtype) {
        let src;
        switch (that.editFeatureData.devtype) {
          case 1:
            src = "../../../static/aoa.png";
            break;
          case 2:
            src = "../../../static/smoke.png";
            break;
          case 3:
            src = "../../../static/alarm.png";
            break;
          case 5:
            src = "../../../static/camera.png";
            break;
          default:
            break;
        }

        that.editFeatureInfo.setStyle(
          new OlStyleStyle({
            image: new OlStyleIcon({
              anchor: [0.5, 1],
              src: src,
              scale: 1,
            }),
            // 设置图片下面显示字体的样式和内容
            text: new Text({
              text: alias + names, // 添加文字描述
              font: "12px font-size", // 设置字体大小
              fill: new Fill({
                // 设置字体颜色
                color: "red",
              }),
              offsetY: 10, // 设置文字偏移量
            }),
          })
        );

        let data = {
          deveui: this.editFeatureData.deveui,
          alias: this.editFeatureData.alias,
        };
        updateDevOther(
          data,
          that.tenantkey_A,
          that.tenantid_A,
          that.userName
        ).then((res) => {
          if (res.code == 1001) {
            that.$message({
              message: that.$t("mapmanagement.editsuccess"),
              type: "success",
            });
            //移动完成重新设置该点xy信息
            that.editFeatureInfo.set("alias", that.editFeatureData.alias);
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        });
      } else {
        if (this.intoProjectType == 1) {
          if (that.editFeatureInfo.values_.type == 2) {
            that.editFeatureInfo.setStyle(
              new OlStyleStyle({
                image: new OlStyleIcon({
                  anchor: [0.5, 1],
                  src: "../../../static/beacon_sos.png",
                  scale: 1,
                }),
                // 设置图片下面显示字体的样式和内容
                text: new Text({
                  text: alias + names, // 添加文字描述 // 添加文字描述
                  font: "12px font-size", // 设置字体大小
                  fill: new Fill({
                    // 设置字体颜色
                    color: "red",
                  }),
                  offsetY: 10, // 设置文字偏移量
                }),
              })
            );
          } else if (
            that.editFeatureInfo.values_.type == 1 &&
            that.editFeatureInfo.values_.clockin == 1
          ) {
            that.editFeatureInfo.setStyle(
              new OlStyleStyle({
                image: new OlStyleIcon({
                  anchor: [0.5, 1],
                  src: "../../../static/clock.png",
                  scale: 1,
                }),
                // 设置图片下面显示字体的样式和内容
                text: new Text({
                  text: alias + names, // 添加文字描述
                  font: "12px font-size", // 设置字体大小
                  fill: new Fill({
                    // 设置字体颜色
                    color: "red",
                  }),
                  offsetY: 10, // 设置文字偏移量
                }),
              })
            );
          } else {
            that.editFeatureInfo.setStyle(
              new OlStyleStyle({
                image: new OlStyleIcon({
                  anchor: [0.5, 1],
                  src: that.iconSrc,
                  scale: 1,
                }),
                // 设置图片下面显示字体的样式和内容
                text: new Text({
                  text: alias + names, // 添加文字描述
                  font: "12px font-size", // 设置字体大小
                  fill: new Fill({
                    // 设置字体颜色
                    color: "red",
                  }),
                  offsetY: 10, // 设置文字偏移量
                }),
              })
            );
          }
          let data = {
            beaconid: this.editFeatureData.deveui,
            alias: this.editFeatureData.alias,
          };
          updateBeacon(
            data,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              that.$message({
                message: that.$t("mapmanagement.editsuccess"),
                type: "success",
              });
              //移动完成重新设置该点xy信息
              that.editFeatureInfo.set("alias", that.editFeatureData.alias);
            } else {
              that.$message({
                message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                type: "error",
              });
            }
          });
        } else if (this.intoProjectType == 2) {
          if (that.editFeatureInfo.values_.clockin == 1) {
            that.editFeatureInfo.setStyle(
              new OlStyleStyle({
                image: new OlStyleIcon({
                  anchor: [0.5, 1],
                  src: "../../../static/clock.png",
                  scale: 1,
                }),
                // 设置图片下面显示字体的样式和内容
                text: new Text({
                  text: alias + names, // 添加文字描述
                  font: "12px font-size", // 设置字体大小
                  fill: new Fill({
                    // 设置字体颜色
                    color: "red",
                  }),
                  offsetY: 10, // 设置文字偏移量
                }),
              })
            );
          } else {
            that.editFeatureInfo.setStyle(
              new OlStyleStyle({
                image: new OlStyleIcon({
                  anchor: [0.5, 1],
                  src: "../../../static/gateway.png",
                  scale: 1,
                }),
                // 设置图片下面显示字体的样式和内容
                text: new Text({
                  text: alias + names, // 添加文字描述
                  font: "12px font-size", // 设置字体大小
                  fill: new Fill({
                    // 设置字体颜色
                    color: "red",
                  }),
                  offsetY: 10, // 设置文字偏移量
                }),
              })
            );
          }
          let data = {
            deveui: this.editFeatureData.deveui,
            alias: this.editFeatureData.alias,
          };
          updateDevList(
            data,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              that.$message({
                message: that.$t("mapmanagement.editsuccess"),
                type: "success",
              });
              //移动完成重新设置该点xy信息
              that.editFeatureInfo.set("alias", that.editFeatureData.alias);
            } else {
              that.$message({
                message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                type: "error",
              });
            }
          });
        }
      }

      that.menu_overlay.setPosition(undefined);
    },

    //查询图标
    searchArranges() {
      this.changeMajor = true;
      this.changeMinor = true;
      if (
        this.searchInuse == "" &&
        this.searchDeveui == "" &&
        this.searchAlias == ""
      ) {
        this.searchInuse = 2;
      }
      var that = this;
      var data;
      if (this.activeMenu != "0") {
        data = {
          deveui: that.searchDeveui,
          alias: that.searchAlias,
          inuse: that.searchInuse,
          devtype: that.activeMenu,
          tenantid: that.contrForPrionum == 5 ? that.superId : that.tenantid_A,
          page: 1,
          count: 20,
          projectid: that.intoProjectid,
        };
      } else {
        if (that.$store.state.intoProjectType == 1) {
          //正向项目
          data = {
            deveui: that.searchDeveui,
            alias: that.searchAlias,
            inuse: that.searchInuse,
            fortype: "2",
            inallot: "1",
            projectid: that.intoProjectid,
            page: 1,
            count: 20,
          };
        } else if (that.$store.state.intoProjectType == 2) {
          //反向项目
          data = {
            deveui: that.searchDeveui,
            alias: that.searchAlias,
            inuse: that.searchInuse,
            inallot: "1",
            projectid: that.intoProjectid,
            page: 1,
            count: 20,
          };
        }
      }

      if (this.searchInuse == 1) {
        data.groundid = that.groundid;
      }
      if (this.activeMenu != "0") {
        getDevOtherList(
          data,
          that.tenantkey_A,
          that.tenantid_A,
          that.userName
        ).then((res) => {
          if (res.code == 1001) {
            that.arrangeData = res.data.list;
            that.currentPage2 = 1;
            that.totalArrange = res.data.size;
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        });
      } else {
        if (that.$store.state.intoProjectType == 1) {
          //正向项目
          getBeaconPosList(
            data,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              that.arrangeData = res.data.list;
              that.currentPage2 = 1;
              that.totalArrange = res.data.size;
            } else {
              that.$message({
                message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                type: "error",
              });
            }
          });
        } else if (that.$store.state.intoProjectType == 2) {
          //反向项目
          getDevPosList(
            data,
            that.tenantkey_A,
            that.tenantid_A,
            that.userName
          ).then((res) => {
            if (res.code == 1001) {
              that.arrangeData = res.data.list;
              that.currentPage2 = 1;
              that.totalArrange = res.data.size;
            } else {
              that.$message({
                message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                type: "error",
              });
            }
          });
        }
      }
    },

    //重置布置查询
    clearArranges() {
      this.changeMajor = true;
      this.changeMinor = true;
      var that = this;
      this.inuseType = [
        {
          index: 1,
          message: that.$t("floormanagement.value1"),
        },
        {
          index: 2,
          message: that.$t("floormanagement.value2"),
        },
      ];
      Object.assign(
        this.$data.inuseType,
        this.$options.data.call(this).inuseType
      );
      this.searchDeveui = "";
      this.searchAlias = "";
      this.searchInuse = 2;

      this.currentPage2 = 1;
      this.searchArranges();
      if (this.arrange && this.map) {
        // slice 拷贝，避免 removeLayer 时改动到正在遍历的数组
        const LayerArrays = this.map.getLayers().getArray().slice();
        for (let i = LayerArrays.length - 1; i > 0; i--) {
          const layer = LayerArrays[i];
          if (this.isFenceVectorLayer(layer)) {
            continue;
          }
          const source = layer.getSource && layer.getSource();
          if (source && typeof source.getFeatures === "function") {
            source.getFeatures().slice().forEach(function (feature) {
              source.removeFeature(feature);
            });
          }
          this.map.removeLayer(layer);
        }
        this.addSubPolygon();
        if (that.$store.state.intoProjectType == 2) {
          that.getArrangeGatewayPos(that.intoProjectid);
        } else {
          that.getArrangeBeaconPos(that.intoProjectid);
        }
        that.renderIndoorFences2d();
      }
    },

    //布置分页
    handleCurrentChangeArrange(val) {
      this.currentPage2 = val;
      if (this.activeMenu == "0") {
        this.changePageSearchArrange(val);
      } else {
        this.menuClick(this.activeMenu, val);
      }
    },

    //布置分页查询
    changePageSearchArrange(val) {
      if (
        this.searchInuse == "" &&
        this.searchDeveui == "" &&
        this.searchAlias == ""
      ) {
        this.searchInuse = 2;
      }
      var page;
      if (val == "" || val == undefined) {
        page = 1;
      } else {
        page = val;
      }
      var that = this;
      var data;
      if (this.$store.state.intoProjectType == 1) {
        //正向项目
        data = {
          deveui: that.searchDeveui,
          alias: that.searchAlias,
          inuse: that.searchInuse,
          fortype: "2",
          inallot: "1",
          projectid: that.intoProjectid,
          page: page,
          count: 20,
        };
      } else if (that.$store.state.intoProjectType == 2) {
        //反向项目
        data = {
          deveui: that.searchDeveui,
          alias: that.searchAlias,
          inuse: that.searchInuse,
          inallot: "1",
          projectid: that.intoProjectid,
          page: page,
          count: 20,
        };
      }

      if (this.searchInuse == 1) {
        data.groundid = this.groundid;
      }

      if (this.$store.state.intoProjectType == 1) {
        //正向项目
        getBeaconPosList(
          data,
          this.tenantkey_A,
          this.tenantid_A,
          this.userName
        ).then((res) => {
          if (res.code == 1001) {
            that.arrangeData = res.data.list;
            that.totalArrange = res.data.size;
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        });
      } else if (this.$store.state.intoProjectType == 2) {
        //反向项目
        getDevPosList(
          data,
          this.tenantkey_A,
          this.tenantid_A,
          this.userName
        ).then((res) => {
          if (res.code == 1001) {
            that.arrangeData = res.data.list;
            that.totalArrange = res.data.size;
          } else {
            that.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        });
      }
    },

    //获取建筑信息
    getBuildingLists() {
      var that = this;
      // getBuildGroundList(
      //   this.searchList,
      //   this.tenantkey_A,
      //   this.tenantid_A,
      //   this.userName
      // ).then((res) => {
      //   if (res.code == 1001) {
      //     that.tableData = res.data.list;
      //     that.total = res.data.size;
      //   }
      // });
    },

    // 布置
    hexToRgba(hex, opacity) {
      const rgb = parseInt(hex.slice(1), 16);
      const r = (rgb >> 16) & 0xff;
      const g = (rgb >> 8) & 0xff;
      const b = rgb & 0xff;
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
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
      this.fenceVectorLayer = new VectorLayer({
        source: this.fenceVectorSource,
        zIndex: 5,
      });
      this.fenceVectorLayer.set("isElectronicFenceLayer", true);
      this.map.addLayer(this.fenceVectorLayer);
    },
    isFenceVectorLayer(layer) {
      return !!(
        layer &&
        (layer === this.fenceVectorLayer || layer.get("isElectronicFenceLayer"))
      );
    },
    shouldRemoveVectorLayer(layer) {
      if (!layer || !layer.getSource || this.isFenceVectorLayer(layer)) {
        return false;
      }
      return !layer.getSource().image_;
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
          that.renderIndoorFences2d();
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
        feature.setStyle(
          new Style({
            fill: new Fill({
              color: that.hexToRgba(color, 0.3),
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
    arrangeMaps(info, scope) {
      var that = this;
      this.glbExtent = null;
      this.changeMajor = true;
      this.changeMinor = true;
      this.dobuleClick = true;
      if (scope.row.mapname === null) {
        that.$message({
          message: that.$t("floormanagement.Unboundmap"),
          type: "warning",
        });

        that.dobuleClick = false;
        return;
      }
      if (that.intoProjectType == 1) {
        that.iconSrc = "../../../static/beacon.png";
        that.showOptions = true;
        that.showOption = 1;
      } else if (that.intoProjectType == 2) {
        that.iconSrc = "../../../static/gateway.png";
        that.showOptions = true;
        that.showOption = 5;
      }

      this.groundid = info.id;
      this.buildid = info.buildid;
      if (Number(info.maptype) === 3) {
        const extent = [Number(info.length), Number(info.width), Number(info.reallength), Number(info.realwidth)];
        const x = extent[2] - extent[0], y = extent[3] - extent[1];
        if (!extent.every(Number.isFinite) || x <= 0 || y <= 0) {
          this.$message.warning('3D 地图坐标范围无效');
          this.$emit('change', false);
          return;
        }
        const base = host.host.endsWith('/') ? host.host : host.host + '/';
        const loading = this.$loading({ text: this.$t('glbUi.loadingMap') });
        glbMapImage(base + 'indoormap/' + info.filetype).then(image => {
          this.glbExtent = extent;
          this.imgUrl = image;
          this.length = this.reallength = x;
          this.width = this.realwidth = y;
          this.mapLength = x;
          this.pendingMapInit = { x, y, info };
          this.arrange = true;
          this.searchInuse = 2;
        }).catch(() => {
          this.$message.error(this.$t('glbUi.loadCheck'));
          this.$emit('change', false);
        }).finally(() => loading.close());
        return;
      }
      if (info.maptype == 1) {
        const base = host.host && host.host.endsWith('/') ? host.host : (host.host + '/');
        this.imgUrl = base + "indoormap/" + info.filetype;
        this.reallength = info.reallength;
        this.length = info.length;
        this.realwidth = info.realwidth;
        this.width = info.width;
        if (info.reallength) {
          this.mapLength = info.reallength;
        } else {
          this.mapLength = null;
        }
        this.pendingMapInit = {
          x: info.length,
          y: info.width,
          info: info,
        };
        this.arrange = true;
        // this.showTable = true;
      }
      this.searchInuse = 2;
    },
    handleArrangeDialogOpened() {
      if (!this.pendingMapInit) {
        return;
      }
      if (this._mapInitInFlight) {
        return;
      }
      clearTimeout(this._arrangeOpenTimer);
      this._mapInitInFlight = true;
      this.initMapWhenReady(this.pendingMapInit);
    },
    initMapWhenReady(pending, retries = 0, lastWidth = 0, stableCount = 0) {
      const generation = this._mapInitGeneration;
      this.$nextTick(() => {
        requestAnimationFrame(() => {
          if (generation !== this._mapInitGeneration) {
            this._mapInitInFlight = false;
            return;
          }
          const mapEl = this.$refs.map;
          const currentWidth = mapEl?.offsetWidth || 0;
          if (
            !mapEl ||
            currentWidth === 0 ||
            mapEl.offsetHeight === 0
          ) {
            if (retries < 25) {
              setTimeout(
                () => this.initMapWhenReady(pending, retries + 1),
                50
              );
            } else {
              this._mapInitInFlight = false;
            }
            return;
          }
          if (currentWidth === lastWidth) {
            stableCount += 1;
          } else {
            stableCount = 0;
          }
          if (stableCount < 2) {
            setTimeout(
              () =>
                this.initMapWhenReady(
                  pending,
                  retries + 1,
                  currentWidth,
                  stableCount
                ),
              50
            );
            return;
          }
          this.pendingMapInit = null;
          this.forceMapContainerSize();
          this.mapInit(pending.x, pending.y, pending.info);
          this._mapInitInFlight = false;
          this.scheduleMapResize();
        });
      });
    },
    getArrangeMapAreaHeight() {
      const mapEl = this.$refs.map;
      const dialogBody = mapEl?.closest(".el-dialog__body");
      const searchBar = dialogBody?.querySelector(".searchArrange");
      const searchHeight = searchBar?.offsetHeight || 0;
      const bodyHeight = dialogBody?.clientHeight || window.innerHeight;
      return Math.max(bodyHeight - searchHeight - 12, 300);
    },
    forceMapContainerSize() {
      const mapEl = this.$refs.map;
      const wrap = mapEl?.parentElement;
      const mapContent = this.$refs.mapContent;
      if (!mapEl || !wrap || !mapContent) {
        return;
      }
      const rowHeight = this.getArrangeMapAreaHeight();
      const row = mapContent.parentElement;
      if (row) {
        row.style.flex = "1 1 0";
        row.style.minHeight = "0";
        row.style.height = `${rowHeight}px`;
      }
      mapContent.style.height = `${rowHeight}px`;
      wrap.style.height = `${rowHeight}px`;
      const tipEl = wrap.querySelector(".arrange-map-tip");
      const tipHeight = tipEl ? tipEl.offsetHeight : 28;
      const mapHeight = Math.max(rowHeight - tipHeight, 200);
      mapEl.style.width = "100%";
      mapEl.style.height = `${mapHeight}px`;
    },
    syncMapSize() {
      const mapEl = this.$refs.map;
      if (!this.map || !mapEl) {
        return;
      }
      this.forceMapContainerSize();
      const width = mapEl.clientWidth;
      const height = mapEl.clientHeight;
      if (width <= 0 || height <= 0) {
        return;
      }
      this.map.setSize([width, height]);
      mapEl.querySelectorAll("canvas").forEach((canvas) => {
        canvas.style.margin = "0";
        canvas.style.display = "block";
      });
    },
    observeMapResize() {
      this._mapResizeObserver?.disconnect();
      const mapEl = this.$refs.map;
      const dialogBody = mapEl?.closest(".el-dialog__body");
      const target = dialogBody || mapEl;
      if (!target || typeof ResizeObserver === "undefined") {
        return;
      }
      this._mapResizeObserver = new ResizeObserver(() => {
        this.syncMapSize();
      });
      this._mapResizeObserver.observe(target);
    },
    unobserveMapResize() {
      this._mapResizeObserver?.disconnect();
      this._mapResizeObserver = null;
    },
    scheduleMapResize() {
      [0, 100, 350, 600, 800].forEach((delay) => {
        setTimeout(() => {
          this.syncMapSize();
        }, delay);
      });
    },
    //布置页面点击返回
    arrangcancel() {
      let that = this;
      let goBack = false;
      that.clearIndoorFences2d();
      let data = {
        groundid: this.groundid,
      };
      //布置点
      getPointAndNearList(
        data,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001) {
          if (res.data.length == 0 || res.data.length == 1) {
            that.arrange = false;
            that.sub = false;
            that.map.setTarget("masssss");
            that.dobuleClick = false;
            that.$emit("change", false);
            return;
          }
          res.data.forEach((item) => {
            if (item.list.length == 0) {
              goBack = true;
            }
          });
          if (goBack && that.intoProjectType != 2) {
            that
              .$confirm(
                that.$t("floormanagement.tippp6"),
                that.$t("Building.tips"),
                {
                  customClass: "device-message-box",
                  confirmButtonClass: "device-message-confirm",
                  cancelButtonClass: "device-message-cancel",
                  roundButton: false,
                  confirmButtonText: that.$t("terminal.confirm"),
                  cancelButtonText: that.$t("terminal.cancel"),
                  type: "warning",
                  customClass: "msgbox-text-left",
                }
              )
              .then(() => {
                that.arrange = false;
                that.sub = false;
                that.map.setTarget("masssss");
                that.dobuleClick = false;
                that.$emit("change", false);
                return;
              })
              .catch(() => {
                return;
              });
          } else {
            that.arrange = false;
            that.sub = false;
            that.map.setTarget("masssss");
            that.dobuleClick = false;
            that.$emit("change", false);
          }
        }
      });
    },

    //反向项目默认获取未布置的设备,列表显示
    getGatewayPos(projectid, page) {
      var that = this;
      this.searchArrangeList = {
        projectid: projectid,
        inallot: 1,
        inuse: 2,
        workstate: 1,
        page: page,
        count: 20,
      };
      getDevPosList(
        this.searchArrangeList,
        that.tenantkey_A,
        that.tenantid_A,
        that.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.arrangeData = res.data.list;
          that.totalArrange = res.data.size;
        }
      });
    },

    //反向项目获取地图上已布置的设备
    getArrangeGatewayPos(projectid) {
      var that = this;
      const loadToken = ++this._arrangeLoadToken;
      let data2 = {
        projectype: 2,
        groundid: this.groundid,
        projectid: projectid,
        inallot: 1,
        inuse: 1,
      };
      getDevAndOtherList(
        // getDevPosList(
        data2,
        that.tenantkey_A,
        that.tenantid_A,
        that.userName
      ).then((res) => {
        if (loadToken !== that._arrangeLoadToken) return;
        if (res.code == 1001) {
          that.clearArrangeDeviceLayersOnly();
          let devList = res.data.devList;
          let otherList = res.data.otherList;
          that.arrangeFeatures = devList.concat(otherList);
          if (that.arrangeFeatures.length > 0) {
            for (let i = 0; i < that.arrangeFeatures.length; i++) {
              that.addIconMarkers(that.map, that.arrangeFeatures[i]);
            }
          }
          that.dedupeArrangeDeviceLayers();
        }
      });
    },

    //正向项目默认获取未布置的设备,列表显示
    getBeaconPos(projectid, page) {
      var that = this;
      this.searchArrangeList = {
        fortype: 2,
        projectid: projectid,
        inallot: 1,
        inuse: 2,
        workstate: 1,
        page: page,
        count: 20,
      };
      getBeaconPosList(
        this.searchArrangeList,
        that.tenantkey_A,
        that.tenantid_A,
        that.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.arrangeData = res.data.list;
          that.totalArrange = res.data.size;
        }
      });
    },

    //正向项目获取地图上已布置的设备
    getArrangeBeaconPos(projectid) {
      var that = this;
      const loadToken = ++this._arrangeLoadToken;
      let data2 = {
        projectype: 1,
        groundid: that.groundid,
        projectid: projectid,
        inallot: 1,
        inuse: 1,
      };
      getDevAndOtherList(
        data2,
        that.tenantkey_A,
        that.tenantid_A,
        that.userName
      ).then((res) => {
        if (loadToken !== that._arrangeLoadToken) return;
        if (res.code == 1001) {
          // 先清再加，避免初始化被触发两次时叠两套图标
          that.clearArrangeDeviceLayersOnly();
          let devList = res.data.devList;
          let otherList = res.data.otherList;
          that.arrangeFeatures = devList.concat(otherList);
          if (that.arrangeFeatures.length > 0) {
            for (let i = 0; i < that.arrangeFeatures.length; i++) {
              that.addIconMarkers(that.map, that.arrangeFeatures[i]);
            }
          }
          that.dedupeArrangeDeviceLayers();
        }
      });
    },

    //表格里选中
    selectArrange(val) {
      // 关闭其他绘制
      if (this.sub) {
        this.closeSub();
      }
      var that = this;
      if (val) {
        if (val.inuse == 2) {
          this.selectArrangeData = val;
        }
      }
    },
  },
  beforeUnmount() {
    this.unobserveMapResize();
  },
  beforeMount() {
    // this.getBuildingLists();
  },
};
</script>

<style scoped>
.el-message--success {
  display: -webkit-box !important;
}

.el-message--error {
  display: -webkit-box !important;
}
.el-message--warning {
  display: -webkit-box !important;
}

.el-table :deep(.el-table__row td) {
  padding: 5px 0 !important;
}
.query,
.reset,
.add {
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
  height: 34px;
  line-height: 34px;
}
.demo-form-inline :deep(.el-form-item .el-input__icon) {
  height: 34px;
  line-height: 34px;
}
.mapContent {
  flex: 1 1 0;
  min-width: 0;
  width: auto;
  height: 100%;
  margin: 0 !important;
}
.searchArrange {
  flex: 0 0 auto;
  margin: 0 !important;
  width: 100%;
}
.arrange-map-wrap {
  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  margin: 0 !important;
}
.arrange-map-tip {
  flex: 0 0 auto;
  width: 100%;
  margin: 0 !important;
}
.arrange-map-row {
  width: 100%;
  flex: 1 1 0;
  min-height: 0;
  min-width: 0;
  display: flex;
  align-items: stretch;
  justify-content: flex-start;
  margin: 0 !important;
  text-align: left;
}
.allmap {
  background-color: white;
  margin: 0 !important;
  width: 100%;
  flex: 1 1 0;
  min-height: 0;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.tableContent {
  flex: 0 0 148px;
  width: 148px;
  min-width: 148px;
  max-width: 148px;
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
  align-self: flex-start;
  margin: 0 !important;
  overflow: hidden;
  position: relative;
  z-index: 5;
  background: rgba(241, 245, 247, 0.96);
  box-sizing: border-box;
  border-left: 1px solid #e4e7ed;
  padding: 4px 0 8px;
}
.tableContent.is-expanded {
  flex: 0 0 32%;
  width: 32%;
  min-width: 320px;
  max-width: 38%;
  align-self: stretch;
  overflow: hidden;
  background: #f1f5f7;
  padding: 0;
}
.show_table {
  flex: 0 0 148px;
  width: 148px;
  min-width: 148px;
  margin-right: 0;
  z-index: 1;
  text-align: left;
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}
.hamburger {
  width: 28px;
  height: 28px;
  cursor: pointer;
  display: block;
  margin: 6px 0 8px 12px;
  flex: 0 0 auto;
}
.table_data {
  flex: 1 1 0;
  min-width: 0;
  overflow: auto;
}

.chose_table {
  text-align: left !important;
  background-color: transparent !important;
  border: 0 !important;
  width: 100% !important;
  min-height: 0 !important;
  padding: 0 !important;
  --el-menu-base-level-padding: 12px;
  --el-menu-level-padding: 0px;
}
.tableContent.is-expanded .chose_table {
  background-color: #f1f5f7 !important;
}
.chose_table :deep(.el-menu-item) {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  justify-content: flex-start !important;
  gap: 0 !important;
  width: 100% !important;
  height: 36px !important;
  line-height: 36px !important;
  padding: 0 12px !important;
  padding-left: 12px !important;
  padding-right: 12px !important;
  margin: 0 !important;
  box-sizing: border-box !important;
  background: transparent !important;
  text-align: left !important;
}
.chose_table :deep(.el-menu-item .icon) {
  flex: 0 0 18px !important;
  width: 18px !important;
  height: 18px !important;
  margin: 0 8px 0 0 !important;
}
.chose_table :deep(.el-menu-item > span),
.chose_table :deep(.el-menu-item span) {
  flex: 0 1 auto !important;
  display: block !important;
  width: auto !important;
  max-width: calc(100% - 26px);
  margin: 0 !important;
  padding: 0 !important;
  font-size: 13px;
  line-height: 18px;
  color: #606266;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: left !important;
}
.chose_table :deep(.el-menu-item.is-active) {
  background: transparent !important;
}
.chose_table :deep(.el-menu-item.is-active .icon) {
  background-color: #458bff;
}
.chose_table :deep(.el-menu-item.is-active span) {
  color: #458bff;
  font-weight: 500;
}
.icon {
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  display: inline-block;
  background-color: #9c9c9c;
  transition: background-color 0.2s;
  mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: center;
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: center;
}
.icon.beacon {
  mask-image: url("../../assets/beacon.svg");
  -webkit-mask-image: url("../../assets/beacon.svg");
}
.icon.smoke {
  mask-image: url("../../assets/smoke.svg");
  -webkit-mask-image: url("../../assets/smoke.svg");
}
.icon.aoagw {
  mask-image: url("../../assets/aoagw.svg");
  -webkit-mask-image: url("../../assets/aoagw.svg");
}
.icon.alarm {
  mask-image: url("../../assets/alarm.svg");
  -webkit-mask-image: url("../../assets/alarm.svg");
}
.icon.camera {
  mask-image: url("../../assets/camera.svg");
  -webkit-mask-image: url("../../assets/camera.svg");
}

#leftmenu_container {
  display: none;
}
#leftmenu_container1 {
  display: none;
}

li {
  list-style: none;
  margin-top: 5px;
}
.el-table :deep(.el-table__row td) {
  padding: 0 !important;
}
.el-table :deep(.hover-row td) {
  background-color: #d9eafa !important;
}

#popup_contentLeft {
  background: #fff;
  padding: 3px 15px 3px 10px;
}

#popup_contentLeft li {
  list-style: none;
  text-align: left;
}
#popup_contentLeft li:first-of-type {
  margin-top: 10px;
}
#popup_contentLeft li:last-of-type {
  margin-bottom: 5px;
}
.nearSubtranche {
  word-wrap: break-word;
  word-break: normal;
}
.ol-popup-closerLeft {
  position: absolute;
  top: 0px;
  right: 8px;
}

.divider {
  margin: 5px 0 !important;
}
a {
  text-decoration: none;
}

.arrangeDialog {
  text-align: left;
  background-color: #f1f5f7 !important;
}

.arrange-dialog-inner {
  width: 100%;
  height: 100%;
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  margin: 0 !important;
  padding: 0 !important;
}

.showHeadr :deep(.el-dialog__header) {
  display: block !important;
}
.setAreas :deep(.el-radio-group) {
  display: flex !important;
  flex-wrap: wrap;
}
.setAreas :deep(.el-radio) {
  width: 20%;
  margin-left: 2%;
  margin-right: 0;
  margin-top: 2%;
}

.el-form-item .el-button {
  margin-left: 4px !important;
}
.demo-form-inline {
  margin-right: 0;
}

.allmap :deep(.ol-viewport),
.allmap :deep(.ol-overlaycontainer),
.allmap :deep(.ol-overlaycontainer-stopevent) {
  width: 100% !important;
  height: 100% !important;
  margin: 0 !important;
}

.allmap :deep(.ol-viewport) {
  overflow: hidden !important;
}

.allmap :deep(.ol-viewport canvas) {
  margin: 0 !important;
  display: block;
}
.setAdjoinBeacon :deep(.el-dialog) {
  margin-right: 2%;
}
.addTranche :deep(.el-form-item__content) {
  display: flex;
}
.tranchSwitch {
  display: flex;
  line-height: 34px;
  height: 34px;
}
.tranchSwitch :deep(.ivu-switch) {
  height: 22px;
  margin-top: 6px;
  margin-bottom: 6px;
}
.hamburger {
  display: inline-block;
  vertical-align: middle;
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.hamburger.is-active {
  transform: rotate(180deg);
}
.changShowButton {
  position: absolute;
  bottom: 4%;
  z-index: 1;
}
</style>
