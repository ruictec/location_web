<template>
  <div class="content locate-flow-page">
    <div class="inputContent outdoor-filter-flow terminal-filter-flow page-panel" :class="filterLangClass">
      <el-form
        class="demo-form-inline terminal-filter-form"
        :model="searchList"
      >
        <el-form-item
          :label="$t('staffmanagement.username1')"
          class="terminal-filter-item"
        >
          <el-select
            clearable
            filterable
            remote
            :remote-method="remoteUserMethod"
            v-model="perDeveui"
            :placeholder="$t('staffmanagement.text')"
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
          :label="$t('car.Numberplate')"
          class="terminal-filter-item"
          v-if="intoProjectType == 1"
        >
          <el-select
            clearable
            filterable
            remote
            :remote-method="remoteTBoxMethod"
            v-model="tboxDeveui"
            :placeholder="$t('staffmanagement.text')"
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
        <el-form-item class="terminal-toolbar-item">
          <el-button type="primary" class="query" @click="searchInfo()">{{
            $t("floormanagement.search")
          }}</el-button>
          <el-button type="primary" class="reset" @click="clearBtn()">{{
            $t("floormanagement.reset")
          }}</el-button>
          <el-button type="primary" class="reset" @click="goHis()">{{
            $t("Breadcrumb.Historicaltrack")
          }}</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 地图 -->
    <div class="mapConent page-panel" style="position: relative">
      <MapLayerSwitcher :map="map" @change="onMapStyleChange" />
      <div id="map"></div>
      <!-- 围栏人数已直接在地图上显示，白名单弹窗已废弃
      <div id="popup-num" class="ol-popup-num">
        <a
          href="#"
          id="popup-closer-num"
          class="ol-popup-closer-num"
          @click="closePopup"
        ></a>
        <div id="popup-content-num"></div>
      </div>
      -->
    </div>

    <!-- 鼠标左键显示内容 -->
    <el-dialog
      v-model="visible"
      :width="showBracelet ? '25%' : devGateway ? '26%' : '20%'"
      @close="clearInfo()"
      class="Info_dialog outdoor-info-dialog"
      :modal="false"
      append-to-body
    >
      <!-- 左键显示内容的 -->
      <div id="popup" class="ol-popup">
        <div id="popup-content">
          <ul v-show="devPer" class="container">
            <!-- 左上部分：图片 -->
            <div class="left-top">
              <el-image
                style="width: 100%; height: auto"
                :src="imagePath"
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

          <ul v-show="devTBox" class="tbox-info">
            <div class="tbox-image-wrap">
              <el-image
                class="tbox-image"
                fit="contain"
                :src="imageTBox"
              ></el-image>
            </div>
            <li>{{ $t("locationoutdoor.carnumber") }}{{ tboxName }}</li>
            <el-divider class="divider"></el-divider>
            <li>{{ $t("locationoutdoor.Vehicletype") }}{{ tboxType }}</li>
            <el-divider class="divider"></el-divider>
            <li class="goDev">
              {{ $t("LocationIndoor.TagNo")
              }}<a @click="goDevs(tboxMaplabel)">{{ tboxMaplabel }}</a>
            </li>
            <el-divider class="divider"></el-divider>
            <li>{{ $t("locationoutdoor.time") }}{{ tboxTime }}</li>
            <el-divider class="divider"></el-divider>
          </ul>

          <ul v-show="devGateway" class="gateway-info">
            <li class="gateway-card-head">
              <span class="gateway-card-icon"
                ><i class="el-icon-data-line"></i
              ></span>
              <div class="gateway-card-heading">
                <em>{{ i8n == "zh" ? "基站信息" : "Gateway" }}</em>
                <strong>{{ gatewayInfo.deveui }}</strong>
              </div>
              <span
                class="gateway-status-badge"
                :class="'gateway-status-bg-' + gatewayInfo.statusCode"
              >
                <i
                  class="gateway-info-dot"
                  :class="'gateway-status-' + gatewayInfo.statusCode"
                ></i>
                {{ gatewayInfo.status }}
              </span>
            </li>
            <li class="gateway-card-grid">
              <div class="gateway-cell">
                <em>{{ $t("inspection.alias") }}</em>
                <b>{{ gatewayInfo.alias }}</b>
              </div>
              <div class="gateway-cell">
                <em>{{ $t("buildingmanagement.projectname") }}</em>
                <b>{{ gatewayInfo.projectname }}</b>
              </div>
              <div class="gateway-cell">
                <em>{{ $t("gateway.schemestr") }}</em>
                <b>{{ gatewayInfo.schemestr }}</b>
              </div>
              <div class="gateway-cell">
                <em>{{ $t("gateway.Networkmode") }}</em>
                <b>{{ gatewayInfo.network }}</b>
              </div>
            </li>
            <li class="gateway-card-coord">
              <em>{{ i8n == "zh" ? "坐标" : "Position" }}</em>
              <b>{{ gatewayInfo.lastx }}, {{ gatewayInfo.lasty }}</b>
            </li>
            <li class="gateway-card-foot">
              <span>{{ $t("gateway.firsttime") }}{{ gatewayInfo.firsttime }}</span>
              <span>{{ $t("terminal.statustime") }}{{ gatewayInfo.statustime }}</span>
            </li>
          </ul>
        </div>
      </div>
    </el-dialog>

    <!-- 修改 -->
    <el-dialog
      :title="$t('locationoutdoor.text')"
      v-model="edit"
      class="edit device-dialog"
      width="480px"
      align-center
    >
      <el-form
        :model="editData"
        label-width="120px"
        ref="editData"
        style="text-align: left"
      >
        <el-form-item :label="$t('locationoutdoor.floor')">
          <el-input
            v-model="editData.building"
            :placeholder="$t('locationoutdoor.text1')"
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer><div class="dialog-footer">
        <el-button @click="editCancel()">{{ $t("warning.Cancel") }}</el-button>
        <el-button type="primary" @click="editTrue()">{{
          $t("warning.Sure")
        }}</el-button>
      </div></template>
    </el-dialog>
    <!-- 围栏白名单人员列表弹窗已废弃，后端已删除相关接口
    <el-dialog
      :title="nameNum"
      v-model="showNameNum"
      class="edit"
      width="50%"
      style="text-align: center"
    >
      <el-table :data="numData" style="width: 100" max-height="660" stripe="">
        <el-table-column
          property="username"
          :label="$t('staff.employeename')"
          show-overflow-tooltip
          align="center"
        ></el-table-column>
        <el-table-column
          property="tel"
          :label="$t('staff.telephone')"
          show-overflow-tooltip
          align="center"
        ></el-table-column>
        <el-table-column
          property="worktype"
          :label="$t('staff.Typeofwork')"
          show-overflow-tooltip
          align="center"
        ></el-table-column>
        <el-table-column
          property="maplabel"
          :label="$t('staff.Workcardnumber')"
          show-overflow-tooltip
          align="center"
        ></el-table-column>
      </el-table>
    </el-dialog>
    -->
  </div>
</template>

<script>
import {
  getLastDevGps,
  getMemberNameId,
  getTboxSnId,
  getDevGpsOne,
  getMemberInformation,
  getTboxOne,
  getAssetOne,
  getDevGpsList,
  getFenceManageAndPointList,
  getBuildingList,
  getGroundList,
  getGround,
  getGatewayList,
  // getFenceManageWhiteList,
  // getFenceManageWhiteNum,
} from "../../axios/api";

import "ol/ol.css";
import { Map, View } from "ol";
import TileLayer from "ol/layer/Tile";
import { createOutdoorBaseLayers } from "../../utils/mapSource";

import OlFeature from "ol/Feature";
import OlGeomPoint from "ol/geom/Point";
import OlLayerVector from "ol/layer/Vector";
import OlSourceVector from "ol/source/Vector";
import OlStyleStyle from "ol/style/Style";
import OlStyleIcon from "ol/style/Icon";

import ImageLayer from "ol/layer/Image";
// import Overlay from "ol/Overlay";

// 用来添加相关文字描述的
import Text from "ol/style/Text";
import Fill from "ol/style/Fill";

// 描线
import { Stroke, Style } from "ol/style";
import { LineString, Polygon } from "ol/geom";
import { Vector as VectorSource } from "ol/source";
import { Vector as VectorLayer } from "ol/layer";
import Feature from "ol/Feature";

//地图控件
import ScaleLine from "ol/control/ScaleLine"; //比例尺控件
import { fromLonLat } from "ol/proj";
import { boundingExtent, getCenter } from "ol/extent";

import host from "../../host";
import MapLayerSwitcher from "../../components/map/MapLayerSwitcher";
import mapStyleMixin from "../../mixins/mapStyleMixin";
export default {
  name: "LocationOutdoor",
  components: {
    MapLayerSwitcher,
  },
  mixins: [mapStyleMixin],
  data() {
    return {
      i8n: this.$store.state.i18n,
      outdoorBaseLayers: [],
      contrForPrionum: this.$store.state.userInfo.prionum,
      tenantid_A: this.$store.state.userInfo.tenantid,
      tenantkey_A: this.$store.state.userInfo.tenantkey,
      userName: this.$store.state.userInfo.username,
      intoProjectType: this.$store.state.intoProjectType,
      userList: [],
      tboxList: [],
      searchList: {
        deveui: "",
        projectid: this.$store.state.projectid,
        devtype: "",
        postype: 2,
      },
      sostype: false, //判断是否为SOS告警
      map: "",
      seeLayer: "",
      view: "",
      mapName: "map",
      vectorLayer: null,
      source: null,
      gatewaySource: null,
      gatewayLayer: null,
      imgMsg: "",
      edit: false,

      // building: this.$store.state.building - 1, //默认楼栋号
      building: 0, //默认楼栋号
      mapInfo: "",
      buildingNameList: [], //用来判断是否有重名的
      editData: {
        building: "",
        src: "",
        id: "",
        lati: "",
        longi: "",
        projectid: "",
      },
      arrs: [],
      editFeatureInfo: "",
      oldEditBUilding: "",
      menu_overlay: "",
      zoom: this.$store.state.mapZoom,
      perDeveui: "",
      tboxDeveui: "",
      // wsuri:
      //   "ws://192.168.2.12:14501/websocket/map/" + this.$store.state.projectid,

      wsuri: host.ws + "map/" + this.$store.state.projectid,

      //输入框模糊查询
      userLoading: false,
      tboxLoading: false,
      userOptions: [],
      tboxOptions: [],

      //点击显示的个人信息

      visible: false, //信息详情弹框
      devPer: false, //单击显示人的信息
      showBracelet: false, //是否显示手环健康数据
      devTBox: false, //单击显示车辆的信息
      devAsset: false, //单击显示资产的信息
      devGateway: false, //单击显示基站的信息
      gatewayInfo: {},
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
      imagePath: "",
      gpstime: "",
      imageAsset: "",
      assetName: "",
      assetType: "",
      assetModel: "",
      assetBeaconid: "",
      assetDepart: "",
      assetUser: "",
      assetTime: "",
      imageTBox: "",
      tboxName: "",
      tboxType: "",
      tboxMaplabel: "",
      tboxTime: "",
      // 车辆开门告警闪烁：deveui -> 是否开门闪烁；timer/layer 仅运行时使用
      vehicleDoorOpen: {},
      vehicleFlashTimers: {},
      vehicleFlashLayers: {},
      mapCenter: [],
      xinaoList: [],
      AllFences: [],
      vectorSource: null,
      fences: [], // 存储围栏和数字的数组
      // popupOverlay: null,
      // popupCloser: null,
      // nameNum: "",
      // showNameNum: false,
      // numData: [],
      // whiteType: "",
      // whiteNum: 0,
      // blackNum: 0,
      // whiteNotNum: 0,
      // fenceId: "",
      battery: "", //工卡电量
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
    // 跳转定位管理-历史轨迹页：只带已选人员/车辆的名称，查不到名称时才带设备号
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
    // 清空个人信息和车辆信息
    clearInfo() {
      this.imageTBox = "";
      this.imagePath = "";
      this.username = "";
      this.age = "";
      this.sexstr = "";
      this.tel = "";
      this.maplabel = "";
      this.cardno = "";
      this.worktype = "";
      this.depart = "";
      this.gpstime = "";
      this.imageAsset = "";
      this.assetName = "";
      this.assetType = "";
      this.assetModel = "";
      this.assetBeaconid = "";
      this.assetDepart = "";
      this.assetUser = "";
      this.assetTime = "";
      this.tboxName = "";
      this.tboxType = "";
      this.tboxMaplabel = "";
      this.tboxTime = "";
      this.devGateway = false;
      this.gatewayInfo = {};
    },
    //查询
    searchInfo(per, tbox) {
      var that = this;
      if (that.websock) {
        console.log("断开");
        that.websock.close(); //断开websocket
      }
      if (this.perDeveui && this.tboxDeveui) {
        this.$message({
          message: this.$t("locationoutdoor.text2"),
          type: "warning",
        });
        return;
      }

      if (this.perDeveui) {
        this.tboxDeveui = "";
        this.searchList.deveui = this.perDeveui;
        if (that.intoProjectType == 1) {
          that.searchList.devtype = 1;
        } else if (that.intoProjectType == 2) {
          that.searchList.devtype = 2;
        }
      }
      if (this.tboxDeveui) {
        this.perDeveui = "";
        this.searchList.deveui = this.tboxDeveui;
        this.searchList.devtype = 4;
      }
      if (per) {
        this.searchList.deveui = per;
        if (that.intoProjectType == 1) {
          that.searchList.devtype = 1;
        } else if (that.intoProjectType == 2) {
          that.searchList.devtype = 2;
        }
      }
      if (tbox) {
        this.searchList.deveui = tbox;
        this.searchList.devtype = 4;
      }

      // 告警跳转：用 getWarningPointByWarningid 写入的 sosData.points 打点
      if (that.$route.query.warning == "true") {
        let sosData = that.$store.state.sosData || {};
        const points = Array.isArray(sosData.points) ? sosData.points : [];
        const isMulti = Number(sosData.type) === 2 || points.length > 1;

        if (!points.length) {
          that.$message({
            message: that.$t("tet.tet8"),
            type: "warning",
          });
          return;
        }

        const plotPoint = (p) => {
          const info = {
            ...sosData,
            ...p,
            projectid: sosData.projectid || p.projectid,
            deveui: p.deveui,
            username: p.username,
            x: p.x,
            y: p.y,
            gpstime: p.gpstime,
            devtype: p.devtype != null ? p.devtype : sosData.devtype || 1,
          };
          that.delFeature(info);
          if (Number(info.devtype) === 4) {
            that.applyVehicleAlarm(info.deveui, info.alarm, true);
            that.addTBoxIconMarker(that.map, info, true);
          } else {
            that.addIconMarker(that.map, info, true);
          }
        };

        if (isMulti) {
          that.perDeveui = "";
          that.tboxDeveui = "";
          const keepSos = that.sostype;
          setTimeout(() => {
            points.forEach((p) => {
              that.sostype = keepSos;
              plotPoint(p);
            });
            that.sostype = false;
            if (points[0]) {
              const center = fromLonLat([points[0].x, points[0].y]);
              that.map.getView().setCenter(center);
            }
          }, 100);
          return;
        }

        const first = points[0];
        const eui = first.deveui || sosData.deveui;
        if (tbox || that.tboxDeveui || sosData.devtype == 4) {
          that.remoteTBoxMethod(eui);
          setTimeout(() => {
            that.perDeveui = "";
            that.tboxDeveui = eui;
          }, 201);
          setTimeout(() => {
            plotPoint({ ...first, devtype: 4 });
            const center = fromLonLat([first.x, first.y]);
            that.map.getView().setCenter(center);
          }, 100);
        } else {
          that.remoteUserMethod(eui);
          setTimeout(() => {
            that.tboxDeveui = "";
            that.perDeveui = eui;
          }, 201);
          setTimeout(() => {
            plotPoint(first);
            const center = fromLonLat([first.x, first.y]);
            that.map.getView().setCenter(center);
          }, 100);
        }
        return;
      }

      if (!this.searchList.deveui) {
        this.$message({
          message: this.$t("locationoutdoor.text3"),
          type: "warning",
        });
        return;
      }
      getDevGpsOne(
          this.searchList,
          this.tenantkey_A,
          this.tenantid_A,
          this.userName
        ).then((res) => {
          if (res.code == 1001) {
            if (per) {
              that.remoteUserMethod(res.data.deveui);
              setTimeout(() => {
                that.perDeveui = res.data.deveui;
              }, 201);
            }
            if (tbox) {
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
                message: this.$t("locationoutdoor.text4"),
                type: "warning",
              });
            } else {
              if (res.data.postype == 1) {
                that.$confirm(
                  this.$t("locationoutdoor.text5"),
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
                            path: "/location/indoor/locationindoor",
                            query: { deveui: res.data.deveui },
                          });
                        } else if (that.tboxDeveui) {
                          that.$router.push({
                            path: "/location/indoor/locationindoor",
                            query: { tboxDeveui: res.data.deveui },
                          });
                        }
                      }
                    },
                  }
                );
              } else if (res.data.postype == 2) {
                if (that.websock) {
                  that.websock.close(); //断开websocket
                }
                that.delFeature(res.data);
                if (that.perDeveui || per) {
                  that.addIconMarker(that.map, res.data, true);
                } else if (that.tboxDeveui || tbox) {
                  that.applyVehicleAlarm(res.data.deveui, res.data.alarm, true);
                  that.addTBoxIconMarker(that.map, res.data, true);
                }
                const center = fromLonLat([res.data.x, res.data.y]);
                that.map.getView().setCenter(center);
                that.wsuri = host.ws + "map/" + that.searchList.deveui;
                that.initWebsocketOne();
              }
            }
          } else {
            this.$message({
              message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
              type: "error",
            });
          }
        });
    },
    //刷新
    clearBtn() {
      //重置搜索框
      this.perDeveui = "";
      this.tboxDeveui = "";

      this.searchList = {
        deveui: "",
        projectid: this.$store.state.projectid,
        devtype: "",
        postype: 2,
      };
      //重新连接websocket
      this.initWebsocket();
      this.getMemberNames();
      this.getTboxSnIds();
      console.log(this.sostype);
      this.sostype = false;
      this.clearAllVehicleFlash();
      var that = this;
      //删除所有图标   //重新获取
      let LayerArrays;
      if (this.map) {
        LayerArrays = that.map.getLayers().getArray();
      }

      //删除所有人员/车辆/资产标记，保留围栏与底图图层
      const layersToRemove = [];
      LayerArrays.forEach((layer) => {
        if (layer instanceof VectorLayer) {
          if (layer.getSource() === that.vectorSource) {
            return;
          }
          const features = layer.getSource().getFeatures();
          if (
            features.length > 0 &&
            features[0].values_.deveui &&
            !features[0].values_.isGateway
          ) {
            layersToRemove.push(layer);
          }
        }
      });
      layersToRemove.forEach((layer) => {
        that.map.removeLayer(layer);
      });
      let data = {
        projectid: this.$store.state.projectid,
        gpstype: 2,
      };
      getLastDevGps(
        data,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.mapInfo = res.data;
          setTimeout(() => {
            if (this.mapInfo.length > 0) {
              for (let i = 0; i < that.mapInfo.length; i++) {
                that.addIconMarkers(that.map, that.mapInfo[i]);
              }
              that.fitToDeviceMarkers(that.map, that.mapInfo);
            }
          }, 0);
        }
      });
    },
    // 显示围栏
    showAllFence() {
      var that = this;
      return new Promise((resolve) => {
        let data = {
          projectid: this.$store.state.projectid,
        };
        getFenceManageAndPointList(
          data,
          this.tenantkey_A,
          this.tenantid_A,
          this.userName
        ).then((res) => {
          if (res.code == 1001) {
            let editFencess = [];
            res.data.forEach((item) => {
              let editFences = [];
              item.list.forEach((items) => {
                editFences.push([items.pointX, items.pointY]);
              });

              editFencess.push({
                coordinates: editFences,
                color: item.colour,
                opacity: item.opacity,
                id: item.id,
                num: item.num,
              });
            });
            that.AllFences = editFencess;
          }
          resolve();
        });
      });
    },
    // 将16进制颜色和透明度转换为rgba格式
    hexToRgba(hex, opacity) {
      const rgb = parseInt(hex.slice(1), 16); // 转换为 RGB 整数
      const r = (rgb >> 16) & 0xff;
      const g = (rgb >> 8) & 0xff;
      const b = (rgb >> 0) & 0xff;
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    },
    normalizeFenceOpacity(value) {
      const num = Number(value);
      if (!Number.isFinite(num) || num <= 0 || num > 1) return 1;
      return num;
    },
    formatFenceNumberText(num) {
      const count = Number(num) || 0;
      if (count <= 0) {
        return "";
      }
      return String(count) + this.$t("warning.people");
    },
    recreateFences() {
      this.vectorSource.clear();
      this.fences = [];
      this.AllFences.forEach((fenceData) => {
        const gpsCoords = fenceData.coordinates;
        const color = fenceData.color;
        const opacity = this.normalizeFenceOpacity(fenceData.opacity);
        const mercatorCoords = gpsCoords.map((coord) => fromLonLat(coord));
        const polygon = new Polygon([mercatorCoords]);
        const fenceNum =
          fenceData.num === null || fenceData.num === undefined
            ? 0
            : fenceData.num;

        const fenceFeature = new Feature({
          geometry: polygon,
          type: "fence",
          id: fenceData.id,
          number: fenceNum,
        });
        const numberFeature = new Feature({
          geometry: polygon.getInteriorPoint(),
          number: fenceNum,
          type: "number",
          id: fenceData.id,
        });

        fenceFeature.setStyle(
          new Style({
            fill: new Fill({
              color: this.hexToRgba(color, opacity),
            }),
            stroke: new Stroke({
              color: color,
              width: 2,
            }),
          })
        );
        numberFeature.setStyle(
          new Style({
            text: new Text({
              text: this.formatFenceNumberText(fenceNum),
              font: "24px Calibri,sans-serif",
              fill: new Fill({ color: "black" }),
              stroke: new Stroke({
                color: "white",
                width: 2,
              }),
            }),
          })
        );

        this.vectorSource.addFeature(fenceFeature);
        this.vectorSource.addFeature(numberFeature);
        this.fences.push({ fenceFeature, numberFeature });
      });
    },
    updateNumber(fenceIndex, newNumber) {
      if (!this.fences || !this.fences[fenceIndex]) return;
      const count = Number(newNumber) || 0;
      const { numberFeature, fenceFeature } = this.fences[fenceIndex];
      if (!numberFeature || !fenceFeature) return;

      numberFeature.set("number", count);
      fenceFeature.set("number", count);

      const textStyle = numberFeature.getStyle().getText();
      if (textStyle) {
        textStyle.setText(this.formatFenceNumberText(count));
      }

      this.vectorSource.changed();
    },
    // 让视野覆盖所有有效的设备最后位置；无有效位置时保持当前视野
    fitToDeviceMarkers(map, list) {
      if (!map || !Array.isArray(list)) return;
      const coords = [];
      list.forEach((item) => {
        if (!item || item.x == null || item.y == null) return;
        if (item.x === "" || item.y === "") return;
        const lng = Number(item.x);
        const lat = Number(item.y);
        if (
          !Number.isFinite(lng) ||
          !Number.isFinite(lat) ||
          (lng === 0 && lat === 0) ||
          Math.abs(lng) > 180 ||
          Math.abs(lat) > 90
        ) {
          return;
        }
        coords.push(fromLonLat([lng, lat]));
      });
      if (!coords.length) return;

      const view = map.getView();
      const extent = boundingExtent(coords);
      const maxZoom = 16;
      map.updateSize();
      const size = map.getSize();
      if (!size || !size[0] || !size[1]) {
        view.setCenter(getCenter(extent));
        view.setZoom(maxZoom);
        return;
      }
      // 预留图标和名称的空间，容器过小时按比例缩小边距
      const padding = Math.min(80, Math.min(size[0], size[1]) / 4);
      view.fit(extent, {
        size,
        padding: [padding, padding, padding, padding],
        maxZoom,
      });
    },
    //初始化地图
    initMap() {
      var that = this;
      that.vectorSource = new VectorSource();
      that.seeLayer = [
        ...that.outdoorBaseLayers,

        new VectorLayer({
          source: that.vectorSource,
          renderMode: "vector",
        }),
      ];

      // 默认使用项目坐标（或兜底坐标），有有效设备位置时再适配到设备范围
      that.view = new View({
        center: fromLonLat(that.mapCenter),
        zoom: 15,
      });
      setTimeout(() => {
        that.map = new Map({
          target: "map",
          layers: that.seeLayer,
          view: that.view,
        });

        that.map.addControl(new ScaleLine());
        if (that.mapInfo.length > 0) {
          for (let i = 0; i < that.mapInfo.length; i++) {
            that.addIconMarkers(that.map, that.mapInfo[i]);
          }
          that.fitToDeviceMarkers(that.map, that.mapInfo);
        }
        that.loadBuildings();
        that.loadGatewayMarkers();
        that.mapClick();
        that.addLine(that.map);
        // that.initializePopup(that.map);
        that.showAllFence().then(() => {
          that.recreateFences();
        });
      }, 0);
    },

    // 加载项目下全部楼栋到地图
    loadBuildings() {
      var that = this;
      if (!this.map) {
        return;
      }
      getBuildingList(
        { projectid: this.$store.state.projectid },
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001 && res.data && res.data.length > 0) {
          for (let i = 0; i < res.data.length; i++) {
            that.addBuildingMarker(that.map, res.data[i]);
          }
        }
      });
    },

    addBuildingMarker(map, info) {
      if (!map || !info) {
        return;
      }
      const longi = Number(info.longi);
      const lati = Number(info.lati);
      if (
        Number.isNaN(longi) ||
        Number.isNaN(lati) ||
        (longi === 0 && lati === 0)
      ) {
        return;
      }
      const mercatorCoord = fromLonLat([longi, lati]);
      const buildingName =
        info.buildtype == 1 || info.buildtype == null
          ? info.building
          : info.building + "(3D)";
      const features = new OlFeature({
        longi: longi,
        lati: lati,
        src: info.src,
        projectid: info.projectid,
        building: info.building,
        id: info.id,
        buildtype: info.buildtype,
        isBuilding: true,
        geometry: new OlGeomPoint(mercatorCoord),
      });
      const style = new OlStyleStyle({
        image: new OlStyleIcon({
          anchor: [0.5, 1],
          src: info.src || "../../../static/坐标.png",
          scale: 1,
        }),
        text: this.createMarkerText(buildingName || ""),
      });
      const vectorLayer = new OlLayerVector({
        source: new OlSourceVector({
          features: [features],
        }),
        style: style,
        zIndex: 2,
      });
      map.addLayer(vectorLayer);
    },

    // 测试获取新奥数据
    getDevGpsLists() {
      var that = this;
      getDevGpsList(
        { projectid: this.$store.state.projectid },
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.xinaoList = res.data.list;
          for (let i = 0; i < that.xinaoList.length; i++) {
            that.addIconMarkers(that.map, that.xinaoList[i]);
          }
        }
      });
    },

    // 移除基站图层（重新加载 / 组件销毁时）
    clearGatewayLayer() {
      if (this.gatewayLayer && this.map && this.map.removeLayer) {
        this.map.removeLayer(this.gatewayLayer)
      }
      if (this.gatewaySource) {
        this.gatewaySource.clear()
      }
      this.gatewayLayer = null
      this.gatewaySource = null
    },

    // 基站图标：按心跳状态区分在线 / 离线 / 未知，图标下方标注别名
    gatewayMarkerStyle(feature) {
      const status = feature.get("gwStatus")
      let src = "../../../static/basenull.png"
      if (status == 1) {
        src = "../../../static/baseon.png"
      } else if (status == 2) {
        src = "../../../static/baseoff.png"
      }
      // 没配别名时退回设备号，保证图标下方仍有标识
      const label = feature.get("gwAlias") || feature.get("gwEui") || ""
      return new OlStyleStyle({
        image: new OlStyleIcon({ anchor: [0.5, 1], src: src, scale: 1.4 }),
        text: this.createMarkerText(label),
      })
    },

    // 在线状态兜底文案（优先使用接口返回的 hbstatustr）
    gatewayStatusText(status) {
      const zh = this.i8n == "zh"
      if (status == 1) return zh ? "在线" : "Online"
      if (status == 2) return zh ? "离线" : "Offline"
      return zh ? "未知" : "Unknown"
    },

    // 点击基站图标：弹出该基站详情
    handleGatewayClick(feature) {
      const v = feature.values_ || {}
      const status = v.gwStatus
      this.gatewayInfo = {
        deveui: v.gwEui || "-",
        alias: v.gwAlias || "-",
        status: v.gwStatusText || this.gatewayStatusText(status),
        statusCode: status == 2 ? 2 : status == 1 ? 1 : 3,
        projectname: v.gwProject || "-",
        schemestr: v.gwScheme || "-",
        network: v.gwNetwork || "-",
        lastx: v.gwLng,
        lasty: v.gwLat,
        firsttime: v.gwFirsttime || "-",
        statustime: v.gwStatustime || "-",
      }
      this.devPer = false
      this.devTBox = false
      this.devAsset = false
      this.showBracelet = false
      this.devGateway = true
      this.visible = true
    },

    // 加载当前项目下的全部基站点位
    loadGatewayMarkers() {
      if (!this.map) return
      const state = this.$store.state
      const projectid = state.projectid
      const query = { projectid: projectid }
      // 权限 5 的基站归属上级租户，与基站管理页的取数方式保持一致
      if (state.userInfo.prionum == 5 && state.intoProjectSuperid) {
        query.tenantid = state.intoProjectSuperid
      }
      getGatewayList(
        query,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then(res => {
        if (res.code != 1001 || !this.map) return
        const list = (res.data && res.data.list) || []
        const features = []
        list.forEach(gw => {
          // 兜底：接口若未按 projectid 过滤，排除明确属于其它项目的基站
          const gwPid = gw.projectid
          if (
            gwPid != null &&
            gwPid !== "" &&
            !Array.isArray(gwPid) &&
            String(gwPid).indexOf(",") < 0 &&
            String(gwPid) !== String(projectid)
          ) {
            return
          }
          const lng = Number(gw.lastx)
          const lat = Number(gw.lasty)
          // 仅排除 (0,0)（未布置 / 无 GPS 的默认值）与空值、非法数值；
          // 经度 0（本初子午线）或纬度 0（赤道）本身是合法坐标，不能一并过滤
          if (
            gw.lastx == null ||
            gw.lastx === "" ||
            gw.lasty == null ||
            gw.lasty === "" ||
            !Number.isFinite(lng) ||
            !Number.isFinite(lat) ||
            (lng === 0 && lat === 0)
          ) {
            return
          }
          // 本页地图是 EPSG:3857，经纬度必须转换；用 gwEui 而非 deveui，
          // 避免被 clearBtn / delFeature 当成人员图层误删
          features.push(
            new OlFeature({
              isGateway: true,
              gwEui: gw.deveui,
              gwStatus: gw.hbstatus,
              gwAlias: gw.alias,
              gwStatusText: gw.hbstatustr,
              gwProject: gw.projectname,
              gwScheme: gw.schemestr,
              gwNetwork:
                this.i8n == "zh" ? gw.networkstr : gw.ennetwork || gw.networkstr,
              gwLng: lng,
              gwLat: lat,
              gwFirsttime: this.formatDate(gw.firsttime),
              gwStatustime: this.formatDate(gw.statustime),
              geometry: new OlGeomPoint(fromLonLat([lng, lat])),
            })
          )
        })
        this.clearGatewayLayer()
        if (!features.length) return
        this.gatewaySource = new OlSourceVector({ features: features })
        this.gatewayLayer = new OlLayerVector({
          source: this.gatewaySource,
          style: feature => this.gatewayMarkerStyle(feature),
          zIndex: 5,
        })
        this.map.addLayer(this.gatewayLayer)
      })
    },

    //加载已存在的
    addIconMarkers(map, mapInfo) {
      if (mapInfo.x != 0 || mapInfo.y != 0) {
        const mercatorCoord = fromLonLat([mapInfo.x, mapInfo.y]);
        var features = new OlFeature({
          longi: mapInfo.x,
          lati: mapInfo.y,
          projectid: mapInfo.projectid,
          deveui: mapInfo.deveui,
          username: mapInfo.username,
          gpstime: mapInfo.gpstime,
          devtype: mapInfo.devtype,
          battery: mapInfo.battery ? mapInfo.battery : "",
          geometry: new OlGeomPoint(mercatorCoord),
        });

        this.source = new OlSourceVector({
          features: [features],
        });
        let src;
        if (mapInfo.devtype == 4) {
          src = "../../../static/tbox.png";
        } else if (mapInfo.devtype == 3) {
          src = "../../../static/beacon1.png";
        } else {
          src = "../../../static/user1.png";
        }
        let style = new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 1],
            src: src,
            scale: 1,
          }),
          // 设置图片下面显示字体的样式和内容
          text: this.createMarkerText(mapInfo.username),
        });

        this.vectorLayer = new OlLayerVector({
          source: this.source,
          style: style,
          zIndex: 10,
        });
        map.addLayer(this.vectorLayer);
        // 查询加载：车辆 alarm 无值默认关门；alarm=2 开门闪烁
        if (mapInfo.devtype == 4 && mapInfo.deveui) {
          this.applyVehicleAlarm(mapInfo.deveui, mapInfo.alarm, true);
          this.bindVehicleFlashLayer(
            mapInfo.deveui,
            this.vectorLayer,
            src,
            mapInfo.username
          );
        }
      }
    },

    //添加图标
    addIconMarker(map, mapInfo, newCenter) {
      var that = this;
      const mercatorCoord = fromLonLat([mapInfo.x, mapInfo.y]);
      var features = new OlFeature({
        longi: mapInfo.x, //图标传入值
        lati: mapInfo.y, //图标传入值
        projectid: mapInfo.projectid,
        deveui: mapInfo.deveui,
        username: mapInfo.username,
        gpstime: mapInfo.gpstime,
        devtype: mapInfo.devtype,
        battery: mapInfo.battery ? mapInfo.battery : "",
        geometry: new OlGeomPoint(mercatorCoord),
      });

      this.source = new OlSourceVector({
        features: [features],
      });

      let style;
      console.log(this.sostype);
      if (this.sostype) {
        style = new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 1],
            src: "../../../static/usersos.png",
            scale: 1,
          }),
          // 设置图片下面显示字体的样式和内容
          text: this.createMarkerText(mapInfo.username),
        });
      } else {
        style = new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 1],
            src: "../../../static/user1.png",
            scale: 1,
          }),
          // 设置图片下面显示字体的样式和内容
          text: this.createMarkerText(mapInfo.username),
        });
      }

      this.vectorLayer = new OlLayerVector({
        source: this.source,
        style: style,
        zIndex: 10,
      });
      map.addLayer(this.vectorLayer);
      console.log(this.sostype);
      this.sostype = false;
      if (newCenter) {
        const center = fromLonLat([mapInfo.x, mapInfo.y]);
        that.map.getView().setCenter(center);
      }
    },
    addAssetMarker(map, mapInfo) {
      var that = this;
      const mercatorCoord = fromLonLat([mapInfo.x, mapInfo.y]);
      var features = new OlFeature({
        longi: mapInfo.x, //图标传入值
        lati: mapInfo.y, //图标传入值
        projectid: mapInfo.projectid,
        deveui: mapInfo.deveui,
        username: mapInfo.username,
        gpstime: mapInfo.gpstime,
        devtype: mapInfo.devtype,
        geometry: new OlGeomPoint(mercatorCoord),
      });

      this.source = new OlSourceVector({
        features: [features],
      });

      let style = new OlStyleStyle({
        image: new OlStyleIcon({
          anchor: [0.5, 1],
          src: "../../../static/beacon1.png",
          scale: 1,
        }),
        // 设置图片下面显示字体的样式和内容
        text: this.createMarkerText(mapInfo.username),
      });

      this.vectorLayer = new OlLayerVector({
        source: this.source,
        style: style,
        zIndex: 10,
      });
      map.addLayer(this.vectorLayer);
      console.log(this.sostype);
      this.sostype = false;
    },
    addTBoxIconMarker(map, mapInfo, newCenter) {
      console.log(1111);
      console.log(this.sostype);
      var that = this;
      const mercatorCoord = fromLonLat([mapInfo.x, mapInfo.y]);
      var features = new OlFeature({
        longi: mapInfo.x, //图标传入值
        lati: mapInfo.y, //图标传入值
        projectid: mapInfo.projectid,
        deveui: mapInfo.deveui,
        username: mapInfo.username,
        gpstime: mapInfo.gpstime,
        devtype: mapInfo.devtype,
        battery: mapInfo.battery ? mapInfo.battery : "",
        alarm: mapInfo.alarm,
        geometry: new OlGeomPoint(mercatorCoord),
      });

      this.source = new OlSourceVector({
        features: [features],
      });

      let src = "../../../static/tbox.png";
      if (this.sostype) {
        src = "../../../static/tboxsos.png";
      }
      let style = this.buildVehicleStyle(mapInfo.username, src, 1);

      this.vectorLayer = new OlLayerVector({
        source: this.source,
        style: style,
        zIndex: 10,
      });
      map.addLayer(this.vectorLayer);
      console.log(this.sostype);
      this.sostype = false;
      // 按已缓存的开门状态绑定闪烁（alarm 由查询/WebSocket 入口事先 apply）
      if (mapInfo.deveui) {
        this.bindVehicleFlashLayer(
          mapInfo.deveui,
          this.vectorLayer,
          src,
          mapInfo.username
        );
      }
      if (newCenter) {
        const center = fromLonLat([mapInfo.x, mapInfo.y]);
        that.map.getView().setCenter(center);
      }
    },
    // alarm: 2 开门闪烁，3 关门停止；查询无值默认关门
    applyVehicleAlarm(deveui, alarm, fromQuery) {
      if (!deveui) {
        return;
      }
      if (alarm === undefined || alarm === null || alarm === "") {
        if (fromQuery) {
          this.vehicleDoorOpen[deveui] = false;
        }
        return;
      }
      const n = Number(alarm);
      if (n === 2) {
        this.vehicleDoorOpen[deveui] = true;
      } else if (n === 3 || fromQuery) {
        this.vehicleDoorOpen[deveui] = false;
      }
    },
    buildVehicleStyle(username, src, opacity) {
      return new OlStyleStyle({
        image: new OlStyleIcon({
          anchor: [0.5, 1],
          src: src,
          scale: 1,
          opacity: opacity,
        }),
        text: this.createMarkerText(username),
      });
    },
    pauseVehicleFlash(deveui) {
      if (!deveui) {
        return;
      }
      if (this.vehicleFlashTimers[deveui]) {
        clearInterval(this.vehicleFlashTimers[deveui]);
        delete this.vehicleFlashTimers[deveui];
      }
      delete this.vehicleFlashLayers[deveui];
    },
    bindVehicleFlashLayer(deveui, layer, src, username) {
      if (!deveui || !layer) {
        return;
      }
      this.pauseVehicleFlash(deveui);
      this.vehicleFlashLayers[deveui] = {
        layer: layer,
        src: src,
        username: username || "",
        visible: true,
      };
      const shouldFlash = !!this.vehicleDoorOpen[deveui];
      layer.setStyle(this.buildVehicleStyle(username, src, 1));
      if (!shouldFlash) {
        return;
      }
      const tick = () => {
        const meta = this.vehicleFlashLayers[deveui];
        if (!meta || !meta.layer) {
          this.pauseVehicleFlash(deveui);
          return;
        }
        meta.visible = !meta.visible;
        meta.layer.setStyle(
          this.buildVehicleStyle(
            meta.username,
            meta.src,
            meta.visible ? 1 : 0.2
          )
        );
      };
      this.vehicleFlashTimers[deveui] = setInterval(tick, 500);
    },
    clearAllVehicleFlash() {
      Object.keys(this.vehicleFlashTimers || {}).forEach((deveui) => {
        clearInterval(this.vehicleFlashTimers[deveui]);
      });
      this.vehicleFlashTimers = {};
      this.vehicleFlashLayers = {};
      this.vehicleDoorOpen = {};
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
    //时间转换
    formatDate(time) {
      if (time == null || time == 0) {
        return "";
      }
      let date = new Date(parseInt(time) * 1000);
      let date2 = date.toUTCString();
      return this.datetimecut(date2);
    },

    // 点击楼栋：有楼层则确认后跳转室内定位查询
    handleBuildingClick(buildingFeature) {
      var that = this;
      const buildid = buildingFeature.values_.id;
      const buildtype = buildingFeature.values_.buildtype;
      const is3D = buildtype != 1 && buildtype != null;
      const data = { buildid: buildid };
      const fetchFloors = is3D
        ? getGround(data, that.tenantkey_A, that.tenantid_A, that.userName)
        : getGroundList(data, that.tenantkey_A, that.tenantid_A, that.userName);

      fetchFloors.then((res) => {
        if (res.code == 1001 && res.data && res.data.length > 0) {
          that.$confirm(
            that.$t("locationoutdoor.text6"),
            that.$t("Building.tips"),
            {
              customClass: "device-message-box",
              confirmButtonClass: "device-message-confirm",
              cancelButtonClass: "device-message-cancel",
              roundButton: false,
              confirmButtonText: that.$t("terminal.confirm"),
              cancelButtonText: that.$t("terminal.cancel"),
              type: "warning",
              callback: (action) => {
                if (action === "confirm") {
                  that.$router.push({
                    path: "/location/indoor/locationindoor",
                    query: { id: buildid },
                  });
                }
              },
            }
          );
        }
      });
    },

    //单击事件
    mapClick() {
      var that = this;
      var coodinate;
      this.map.on("click", (evt) => {
        var feature = this.map.forEachFeatureAtPixel(
          evt.pixel,
          function (feature) {
            coodinate = evt.coordinate;
            return feature;
          }
        );

        that.battery = "";
        that.devGateway = false;
        if (feature) {
          // 基站图标弹出基站信息；与人员重合时人员图层 zIndex 更高，会优先命中人员
          if (feature.values_.isGateway) {
            that.handleGatewayClick(feature);
            return;
          }
          if (feature.values_.isBuilding) {
            that.handleBuildingClick(feature);
            return;
          }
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
                that.devPer = true;
                that.devTBox = false;
                that.devAsset = false;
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
                that.imagePath = res.data.member.filename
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
                that.visible = true;
              } else {
                that.$message({
                  message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                  type: "error",
                });
                return;
              }
            });
          } else if (feature.values_.devtype == 4) {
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
                that.devPer = false;
                that.showBracelet = false;
                that.devTBox = true;
                that.devAsset = false;
                that.tboxName = res.data.sn;
                that.tboxType = res.data.type;
                that.tboxMaplabel = res.data.maplabel;
                that.tboxTime = that.formatDate(feature.values_.gpstime);
                that.imageTBox = host.host + "profile/" + res.data.filename;

                that.visible = true;
              } else {
                that.$message({
                  message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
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
                that.devPer = false;
                that.showBracelet = false;
                that.devAsset = true;
                that.devTBox = false;
                that.assetName = res.data.name;
                that.assetType = res.data.type;
                that.assetModel = res.data.model;
                that.assetBeaconid = res.data.beaconid;
                that.assetDepart = res.data.depart;
                that.assetUser = res.data.username;
                that.assetTime = that.formatDate(feature.values_.gpstime);
                that.imageAsset = host.host + "profile/" + res.data.filename;

                that.visible = true;
              } else {
                that.$message({
                  message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
                  type: "error",
                });
                return;
              }
            });
          }
          // 围栏人数已在地图上直接显示，不再弹出白名单分类弹窗
          // if (
          //   feature.get("type") === "fence" ||
          //   feature.get("type") === "number"
          // ) {
          //   that.fenceId = feature.get("id");
          //   const totalNum = feature.get("number");
          //   if (totalNum > 0) {
          //     that.showPopup(evt.coordinate, that.fenceId, totalNum);
          //   } else {
          //     that.$message({
          //       message: that.$t("terminal.nodata"),
          //       type: "info",
          //     });
          //   }
          // }
        }
      });
    },
    // 围栏白名单弹窗相关逻辑已废弃，后端已删除 getFenceManageWhiteNum 接口
    // initializePopup(map) {
    //   const container = document.getElementById("popup-num");
    //   const closer = document.getElementById("popup-closer-num");
    //   this.popupCloser = closer;
    //   this.popupOverlay = new Overlay({
    //     element: container,
    //     autoPan: {
    //       animation: {
    //         duration: 250,
    //       },
    //     },
    //   });
    //   map.addOverlay(this.popupOverlay);
    // },
    // showPopup(coordinate, fenceId, totalNum) {
    //   var that = this;
    //   const offsetMinutes = new Date().getTimezoneOffset();
    //   const currentTimeZone = -offsetMinutes * 60;
    //   let data = {
    //     projectid: this.$store.state.projectid,
    //     id: fenceId,
    //     timezone: currentTimeZone,
    //   };
    //   getFenceManageWhiteNum(
    //     data,
    //     this.tenantkey_A,
    //     this.tenantid_A,
    //     this.userName
    //   ).then((res) => {
    //     if (res.code == 1001) {
    //       that.whiteNum = res.data.whiteNum;
    //       that.whiteNotNum = res.data.totalNum - res.data.whiteNum;
    //       that.blackNum = totalNum - res.data.whiteNum;
    //       that.whiteType = res.data.whiteType;
    //       const content = `
    //       <table class="popup-table">
    //         <tr>
    //           <td class="popup-cell" data-category="1"> ${this.$t(
    //             "locationoutdoor.Whitelist"
    //           )}</td>
    //           <td class="popup-cell" data-category="2">${this.$t(
    //             "locationoutdoor.Nonwhitelist"
    //           )}</td>
    //           <td class="popup-cell" data-category="3">${this.$t(
    //             "locationoutdoor.Whitelistnotin"
    //           )}</td>
    //         </tr>
    //         <tr>
    //           <td class="popup-cell" data-category="1">${that.whiteNum}</td>
    //           <td class="popup-cell" data-category="2">${that.blackNum}</td>
    //           <td class="popup-cell" data-category="3">${that.whiteNotNum}</td>
    //         </tr>
    //       </table>
    //     `;
    //       that.$nextTick(() => {
    //         const cells = document.querySelectorAll(".popup-cell");
    //         cells.forEach((cell) => {
    //           cell.addEventListener("click", that.handleClick);
    //         });
    //       });
    //       this.popupOverlay.setPosition(coordinate);
    //       document.getElementById("popup-content-num").innerHTML = content;
    //     } else {
    //       that.$message({
    //         message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
    //         type: "error",
    //       });
    //     }
    //   });
    // },
    // handleClick(event) {
    //   var that = this;
    //   const index = event.target.dataset.category;
    //   let data = {
    //     id: that.fenceId,
    //     projectid: that.$store.state.projectid,
    //     whiteType: that.whiteType,
    //     dataType: "",
    //   };
    //   switch (index) {
    //     case "1":
    //       if (that.whiteNum == 0) {
    //         that.$message({
    //           message: that.$t("terminal.nodata"),
    //           type: "info",
    //         });
    //         return;
    //       } else {
    //         data.dataType = 1;
    //         that.nameNum = that.$t("locationoutdoor.Whitelist");
    //       }
    //       break;
    //     case "2":
    //       if (that.blackNum == 0) {
    //         that.$message({
    //           message: that.$t("terminal.nodata"),
    //           type: "info",
    //         });
    //         return;
    //       } else {
    //         data.dataType = 2;
    //         that.nameNum = that.$t("locationoutdoor.Nonwhitelist");
    //       }
    //       break;
    //     case "3":
    //       if (that.whiteNotNum == 0) {
    //         that.$message({
    //           message: that.$t("terminal.nodata"),
    //           type: "info",
    //         });
    //         return;
    //       } else {
    //         data.dataType = 3;
    //         that.nameNum = that.$t("locationoutdoor.Whitelistnotin");
    //       }
    //       break;
    //   }
    //   getFenceManageWhiteList(
    //     data,
    //     this.tenantkey_A,
    //     this.tenantid_A,
    //     this.userName
    //   ).then((res) => {
    //     if (res.code == 1001) {
    //       that.showNameNum = true;
    //       that.numData = res.data;
    //     } else {
    //       that.$message({
    //         message: that.$store.state.i18n == "zh" ? res.msg : res.enMsg,
    //         type: "error",
    //       });
    //     }
    //   });
    // },
    // closePopup(event) {
    //   event.preventDefault();
    //   this.popupOverlay.setPosition(undefined);
    //   this.popupCloser.blur();
    // },
    // 描线（南海）
    addLine(map) {
      var style = new Style({
        stroke: new Stroke({
          color: "#AA8DC6",
          width: 10,
        }),
      });

      //直线数据，手动添加
      var line = new LineString([
        [122.9272781486751, 23.848426854398152],
        [122.40150850225844, 22.133416341086654],
        [121.78811058143899, 21.35728019637634],
        [120.18576499235964, 19.5296047588327],
        [119.25521102926318, 17.337282710181967],
        [119.05017371536066, 14.734886033725882],
        [118.98708531108292, 12.810689703255191],
        [118.07230344905598, 10.88649337278446],
        [116.57395384745995, 8.96229704231377],
        [111.37587218970845, 3.8613280294327694],
        [110.27425959721639, 2.809788736599442],
        [107.95320447327722, 5.7617448175673145],
        [107.26213818712276, 7.806878264206475],
        [108.44658415967254, 8.693401446500248],
        [110.07396639858125, 11.021809880631187],
        [110.90017584295029, 13.225035065615302],
        [109.69841665114078, 15.428260250599415],
        [107.99592446274401, 17.531338836266087],
      ]);
      var source = new VectorSource({
        wrapX: false,
      });
      var outlineStroke = new Style({
        stroke: new Stroke({
          color: [170, 141, 198, 1],
          lineDash: [2, 7],
        }),
      });
      function getAnimationStrokeStyle() {
        return new Style({
          stroke: new Stroke({
            color: [170, 141, 198, 1],
            widht: 5,
            lineDash: [2, 7], //一组线段和间距交互的数组，可以控制虚线的长度
            lineDashOffset: feature.get("dashOffset"), //偏移量，控制虚线的速度和方向
          }),
        });
      }
      //手动添加数据的矢量数据
      var feature = new Feature({
        geometry: line,
        finished: false,
        dashOffset: -8,
      });

      function getStyle() {
        return [outlineStroke, getAnimationStrokeStyle()];
      }
      var array = [];
      feature.setStyle(getStyle());
      source.addFeature(feature);
      var flightsLayer = new VectorLayer({
        source: source,
        style: style,
        renderMode: "vector",
      });
      map.addLayer(flightsLayer);
      // map.addLayer(newVector)
      setInterval(() => {
        let offset1 = feature.get("dashOffset");
        offset1 = offset1 == 0 ? -8 : offset1 + 1;

        feature.set("dashOffset", offset1);
        feature.setStyle(getStyle());
      }, 100);
    },
    //编辑

    editFeature(feature, menu_overlay) {
      this.menu_overlay = menu_overlay;
      this.editData.building = feature.values_.building;
      this.editData.src = feature.values_.src;
      this.editData.id = feature.values_.id;
      this.editData.lati = feature.values_.lati;
      this.editData.longi = feature.values_.longi;
      this.editData.projectid = feature.values_.projectid;
      this.oldEditBUilding = feature.values_.building;
      this.editFeatureInfo = feature;
      this.edit = true;
    },
    editCancel() {
      this.edit = false;
      this.oldEditBUilding = "";
    },
    editTrue() {
      var that = this;
      if (this.buildingNameList.indexOf(this.editData.building) > -1) {
        this.$message({
          message: this.editData.building + "已存在",
          type: "warning",
        });
        return;
      }
      this.editFeatureInfo.values_.building = this.editData.building;
      this.editFeatureInfo.values_.src = this.editData.src;
      this.editFeatureInfo.values_.id = this.editData.id;
      this.editFeatureInfo.values_.lati = this.editData.lati;
      this.editFeatureInfo.values_.longi = this.editData.longi;
      this.editFeatureInfo.values_.projectid = this.editData.projectid;
      that.edit = false;
      this.buildingNameList = this.buildingNameList.filter(function (item) {
        return item != that.oldEditBUilding;
      });
      this.buildingNameList.push(this.editData.building);
      that.editFeatureInfo.setStyle(
        new OlStyleStyle({
          image: new OlStyleIcon({
            anchor: [0.5, 1],
            src: that.editData.src,
            scale: 1,
          }),
          // 设置图片下面显示字体的样式和内容
          text: that.createMarkerText(that.editData.building),
        })
      );

      that.menu_overlay.setPosition(undefined);
    },
    //删除
    delFeature(e) {
      var that = this;
      let LayerArrays;
      if (this.map) {
        LayerArrays = that.map.getLayers().getArray();
      }
      LayerArrays.forEach((layer) => {
        if (layer instanceof VectorLayer) {
          if (layer.getSource() === that.vectorSource) {
            return;
          }
          if (layer.getSource().getFeatures().length > 0) {
            const firstFeature = layer.getSource().getFeatures()[0];
            if (
              firstFeature.values_ &&
              (firstFeature.values_.isBuilding || firstFeature.values_.isGateway)
            ) {
              return;
            }
            if (e.deveui == firstFeature.values_.deveui) {
              // 图层即将被删，暂停闪烁定时器，但保留开门状态供重新上图后继续闪
              if (firstFeature.values_.devtype == 4) {
                this.pauseVehicleFlash(e.deveui);
              }
              layer
                .getSource()
                .getFeatures()
                .forEach(function (feature) {
                  layer.getSource().removeFeature(feature);
                });
              this.map.removeLayer(layer);
            }
          }
        } else if (layer instanceof ImageLayer) {
          console.log("This layer is an ImageLayer.");
        } else if (layer instanceof TileLayer) {
          console.log("This layer is a TileLayer.");
        } else {
          console.log("This layer type is unknown.");
        }
      });
    },

    //获取页面所有图标
    getAllFeatures() {
      var that = this;
      let LayerArrays = this.map.getLayers().getArray();
      this.arrs = [];
      let info;
      for (let i = 1; i < LayerArrays.length; i++) {
        if (LayerArrays[i].getSource().getFeatures()[0].values_.building) {
          //因为画了南海那边的虚线，导致会多获取一个，判断
          info = {
            building: LayerArrays[i].getSource().getFeatures()[0].values_
              .building,
            longi: LayerArrays[i].getSource().getFeatures()[0].values_.longi,
            lati: LayerArrays[i].getSource().getFeatures()[0].values_.lati,
            src: LayerArrays[i].getSource().getFeatures()[0].values_.src,
            id: LayerArrays[i].getSource().getFeatures()[0].values_.id,
          };
          that.arrs.push(info);
        }
      }
    },
    //获取最后一次位置信息
    getDevGpsLocation() {
      var that = this;
      let data = {
        projectid: this.$store.state.projectid,
        gpstype: 2,
      };
      getLastDevGps(
        data,
        this.tenantkey_A,
        this.tenantid_A,
        this.userName
      ).then((res) => {
        if (res.code == 1001) {
          that.mapInfo = res.data;
          that.initMap();
        }
      });
    },

    //获取员工姓名下拉框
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
            // for (let i = that.tboxList.length - 1; i > -1; i--) {
            //   if (
            //     that.tboxList[i].maplabel == "" ||
            //     that.tboxList[i].maplabel == null ||
            //     that.tboxList[i].maplabel == undefined
            //   ) {
            //     that.tboxList.splice(i, 1);
            //   }
            // }
          }
        }
      );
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

    //websock
    initWebsocket() {
      if (typeof WebSocket === "undefined") {
        alert("您的浏览器不支持WebSocket");
        return false;
      }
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
      this.websock = new WebSocket(this.wsuri);
      this.websock.onopen = this.websocketopenOne;
      this.websock.onmessage = this.websocketonmessage;
      this.websock.onerror = this.websocketerrorOne;
      this.websock.onclose = this.close;
    },
    websocketopen(e) {
      //打开
      console.log("室外定位WebSocket连接成功");
    },
    websocketopenOne(e) {
      //打开
      console.log("室外单人定位WebSocket连接成功");
    },
    //数据接收
    websocketonmessage(res) {
      var that = this;
      if (res.data != "连接成功") {
        var payload = JSON.parse(res.data);
        // 新格式：{ devGps, fenceList }；兼容旧格式（设备字段在根级、围栏为 fenceObj）
        var data = payload.devGps || payload;
        var fenceList = payload.fenceList || payload.fenceObj;
        if (data.deveui) {
          that.delFeature(data);
          if (fenceList && fenceList.length > 0) {
            fenceList.forEach((item) => {
              const index = that.AllFences.findIndex(
                (items) => items.id === item.id
              );
              if (index !== -1) {
                that.updateNumber(
                  index,
                  item.num === null || item.num === undefined ? 0 : item.num
                );
              }
            });
          }
          if (data.status != 2) {
            if (data.devtype == 4) {
              // alarm:2 开门闪烁，3 关门停止；无 alarm 字段则保留原开门状态
              that.applyVehicleAlarm(data.deveui, data.alarm, false);
              that.addTBoxIconMarker(that.map, data);
            } else if (data.devtype == 3) {
              that.addAssetMarker(that.map, data);
            } else {
              that.addIconMarker(that.map, data);
            }
          } else if (data.devtype == 4) {
            that.pauseVehicleFlash(data.deveui);
            delete that.vehicleDoorOpen[data.deveui];
          }
        }
      }
    },
    close(e) {
      console.log("室外WebSocket关闭");
      this.websock.close();
    },
    websocketerror() {
      console.log("室外WebSocket连接失败");
    },
    websocketerrorOne() {
      console.log("室外单人WebSocket连接失败");
    },

    websocketSend(data) {
      this.websock.send(data);
    },
    updateSize() {
      this.map.updateSize();
    },
  },
  beforeMount() {
    let that = this;
    // this.getDevGpsLists();
    if (this.$store.state.longis && this.$store.state.latis) {
      this.mapCenter = [this.$store.state.longis, this.$store.state.latis];
    } else {
      if (that.$store.state.i18n == "zh") {
        that.mapCenter = [118, 32];
      } else {
        that.mapCenter = [0.1, 51.3];
      }
    }
    this.outdoorBaseLayers = createOutdoorBaseLayers(
      this.$store.state.i18n == "zh"
    );
    if (this.$route.query.deveui) {
      if (this.$route.query.sostype == "true") {
        this.sostype = true;
      } else {
        this.sostype = false;
      }
      console.log(this.sostype);
      this.initMap();
      setTimeout(() => {
        this.searchInfo(this.$route.query.deveui);
      }, 0);
    } else if (this.$route.query.tboxDeveui) {
      if (this.$route.query.sostype == "true") {
        this.sostype = true;
      } else {
        this.sostype = false;
      }
      //车辆管理页面跳转
      this.initMap();
      setTimeout(() => {
        this.searchInfo("", this.$route.query.tboxDeveui);
      }, 0);
    } else if (this.$route.query.warning == "true") {
      // 聚集告警等：无单设备号，用 store 中多点位加载
      this.sostype = this.$route.query.sostype == "true";
      this.initMap();
      setTimeout(() => {
        this.searchInfo();
      }, 0);
    } else {
      console.log(this.sostype);
      this.sostype = false;
      this.getDevGpsLocation();
      this.initWebsocket();
    }
    this.getMemberNames();
    this.getTboxSnIds();
  },
  computed: {
    show1() {
      return this.$store.state.show;
    },
    currentProjectid() {
      return this.$store.state.projectid;
    },
    filterLangClass() {
      return this.$store.state.i18n === "en" ? "is-en" : "is-zh";
    },
  },
  watch: {
    // 切换项目后刷新基站，避免地图残留上一个项目的点位
    currentProjectid() {
      this.loadGatewayMarkers();
    },
    show1(val) {
      setTimeout(() => {
        this.updateSize();
      }, 200);
    },
    "$i18n.locale"() {
      this.i8n = this.$store.state.i18n;
    },
    $route: {
      handler(to, from) {
        if (to.query != from.query) {
          this.getMemberNames();
          this.getTboxSnIds();
          if (this.$route.query.deveui) {
            if (this.$route.query.sostype == "true") {
              this.sostype = true;
            } else {
              this.sostype = false;
            }
            console.log(this.sostype);
            setTimeout(() => {
              this.searchInfo(this.$route.query.deveui);
            }, 10);
          } else if (this.$route.query.tboxDeveui) {
            //车辆管理页面跳转
            setTimeout(() => {
              this.searchInfo("", this.$route.query.tboxDeveui);
            }, 10);
          } else {
            console.log(this.sostype);
            this.sostype = false;
            this.getDevGpsLocation();
            this.initWebsocket();
          }
        }
      },
    },
  },
  unmounted() {
    this.clearGatewayLayer();
    this.clearAllVehicleFlash();
    if (this.websock) {
      this.websock.close();
    }
  },
};
</script>

<style scoped>
.Info_dialog :deep(.el-dialog) {
  border-radius: 20px !important;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
}
.Info_dialog :deep(.el-dialog__body) {
  color: #303133 !important;
  background: #fff;
  border-radius: 20px;
}
.container {
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}

.left-top {
  flex: 1 1 40%; /* 左上部分图片宽度为40% */
}

.tbox-info {
  padding: 10px;
  margin: 0;
}

.tbox-image-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  margin: 0 0 10px;
}

.tbox-image-wrap :deep(.tbox-image),
.tbox-image-wrap :deep(.el-image) {
  width: 150px;
  height: 150px;
  display: block;
  margin: 0 auto;
}

.tbox-image-wrap :deep(.el-image__inner) {
  object-fit: contain;
  margin: 0 auto;
}

.right-top {
  flex: 1 1 60%; /* 右上部分宽度为60% */
  display: flex;
  flex-direction: column;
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
  text-decoration: none;
  color: #409eff;
  cursor: pointer !important;
}
.goDev a:hover {
  color: #66b1ff;
  text-decoration: underline;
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
.content {
  position: absolute;
  width: 98%;
  height: 90%;
}
.inputContent.outdoor-filter-flow.terminal-filter-flow {
  height: auto;
  width: 100%;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-start;
  gap: 8px 16px;
  margin: 0 0 12px !important;
  box-sizing: border-box;
  /* 保留 page-panel 内边距，不要写成 padding: 0 */
}
.outdoor-filter-flow.terminal-filter-flow > .terminal-filter-form.demo-form-inline {
  display: contents !important;
}
.outdoor-filter-flow.terminal-filter-flow .terminal-filter-item {
  width: auto !important;
  flex: 0 0 auto !important;
  margin: 0 !important;
  float: none !important;
  display: inline-flex !important;
  align-items: center !important;
}
.outdoor-filter-flow.terminal-filter-flow .terminal-filter-item :deep(.el-form-item__label) {
  width: auto !important;
  min-width: auto !important;
  max-width: none !important;
  padding: 0 8px 0 0 !important;
  margin: 0 !important;
  justify-content: flex-end !important;
  text-align: right !important;
  line-height: 32px;
  box-sizing: border-box;
  white-space: nowrap !important;
  overflow: visible !important;
  flex: 0 0 auto !important;
}
.outdoor-filter-flow.terminal-filter-flow.is-en .terminal-filter-item :deep(.el-form-item__label) {
  width: auto !important;
  min-width: auto !important;
  flex: 0 0 auto !important;
}
.outdoor-filter-flow.terminal-filter-flow .terminal-filter-item :deep(.el-form-item__content) {
  margin-left: 0 !important;
  flex: 0 0 auto !important;
  width: auto !important;
  min-width: 0 !important;
}
.outdoor-filter-flow.terminal-filter-flow .terminal-filter-item :deep(.el-input),
.outdoor-filter-flow.terminal-filter-flow .terminal-filter-item :deep(.el-select) {
  width: 160px !important;
  min-width: 160px !important;
  max-width: 160px !important;
  margin: 0 !important;
  flex: none !important;
}
.outdoor-filter-flow.terminal-filter-flow .terminal-filter-item :deep(.el-input__wrapper),
.outdoor-filter-flow.terminal-filter-flow .terminal-filter-item :deep(.el-select__wrapper) {
  width: 100% !important;
}
.outdoor-filter-flow.terminal-filter-flow .terminal-toolbar-item {
  width: auto !important;
  flex: 0 0 auto !important;
  margin: 0 !important;
  float: none !important;
}
.outdoor-filter-flow.terminal-filter-flow .terminal-toolbar-item :deep(.el-form-item__content) {
  display: inline-flex !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  gap: 8px !important;
  margin: 0 !important;
}
.outdoor-filter-flow.terminal-filter-flow .terminal-toolbar-item :deep(.el-button) {
  margin: 0 !important;
  box-sizing: border-box !important;
}
.mapConent {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: calc(100% - 56px);
  margin-bottom: 20px;
}
#map {
  height: 100%;
  width: 100%;
  z-index: 1;
}
.assignMapContent {
  display: flex;
}

#contextmenu_container {
  background: #fff;
}
#popup {
  display: block;
  background: #fff;
}

#popup-content {
  background: #fff;
}

.divider {
  margin: 5px 0 !important;
}

#popup-content li {
  list-style: none;
  text-align: left;
  cursor: default;
}
/* 基站详情卡片：仅作用于基站面板，不影响人员 / 车辆 / 资产弹框 */
.gateway-info {
  margin: 0 !important;
  padding: 0 !important;
  border: 1px solid #eef2f7;
  border-radius: 14px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
}
.gateway-info * {
  margin: 0 !important;
  box-sizing: border-box;
}
.gateway-card-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px;
  list-style: none;
  border-bottom: 1px solid #eef2f7;
  background:
    radial-gradient(120% 120% at 100% 0%, rgba(34, 211, 238, 0.12), transparent 60%),
    linear-gradient(120deg, rgba(47, 123, 255, 0.12), rgba(47, 123, 255, 0) 70%),
    #fff;
}
.gateway-card-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  color: #fff;
  font-size: 16px;
  background: linear-gradient(135deg, #22d3ee, #2f7bff);
  box-shadow: 0 4px 12px rgba(47, 123, 255, 0.32);
}
.gateway-card-heading {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.gateway-card-heading em {
  font-style: normal;
  font-size: 11px;
  letter-spacing: 0.4px;
  color: #94a3b8;
}
.gateway-card-heading strong {
  font-family: "DIN Alternate", Arial, sans-serif;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.3;
  color: #1f2937;
  word-break: break-all;
}
.gateway-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: 0 0 auto;
  padding: 4px 9px;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  background: #f1f5f9;
  color: #64748b;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}
.gateway-info-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #94a3b8;
}
.gateway-status-1 {
  background: #2f7bff;
  box-shadow: 0 0 6px rgba(47, 123, 255, 0.55);
}
.gateway-status-2 {
  background: #ef4444;
  box-shadow: 0 0 6px rgba(239, 68, 68, 0.55);
}
.gateway-status-3 {
  background: #94a3b8;
}
.gateway-status-bg-1 {
  background: rgba(47, 123, 255, 0.1);
  border-color: rgba(47, 123, 255, 0.25);
  color: #2f7bff;
}
.gateway-status-bg-2 {
  background: rgba(239, 68, 68, 0.1);
  border-color: rgba(239, 68, 68, 0.25);
  color: #dc2626;
}
.gateway-status-bg-3 {
  background: #f1f5f9;
  border-color: #e2e8f0;
  color: #64748b;
}
.gateway-card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  padding: 1px 0;
  list-style: none;
  background: #eef2f7;
}
.gateway-cell {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  padding: 10px 14px;
  background: #fff;
}
/* 奇数项时末项自动铺满一行，避免留出半格空白 */
.gateway-cell:last-child:nth-child(odd) {
  grid-column: 1 / -1;
}
.gateway-cell em {
  font-style: normal;
  font-size: 11px;
  color: #94a3b8;
}
.gateway-cell b {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
  color: #1f2937;
  word-break: break-all;
}
.gateway-card-coord {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 14px;
  list-style: none;
  border-top: 1px solid #eef2f7;
  background: #fbfcfe;
}
.gateway-card-coord em {
  font-style: normal;
  font-size: 11px;
  color: #94a3b8;
  white-space: nowrap;
}
.gateway-card-coord b {
  font-family: "DIN Alternate", Arial, sans-serif;
  font-size: 12px;
  font-weight: 600;
  color: #2f7bff;
  text-align: right;
  word-break: break-all;
}
.gateway-card-foot {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 9px 14px 11px;
  list-style: none;
  border-top: 1px solid #eef2f7;
  background: #f8fafc;
}
.gateway-card-foot span {
  font-size: 11px;
  line-height: 1.4;
  color: #94a3b8;
}
#popup-content li.goDev,
#popup-content li.goDev a {
  cursor: pointer !important;
}
#popup-contents .goDev {
  cursor: pointer;
}

#popup-content li:first-of-type {
  margin-top: 10px;
}
#popup-content li:last-of-type {
  margin-bottom: 5px;
}
.ol-popup-closer {
  position: absolute;
  top: 0px;
  right: 8px;
}

li {
  list-style: none;
  margin-top: 5px;
}
a {
  text-decoration: none;
}
.backProject :deep(.el-page-header__left) {
  height: 24px !important;
  white-space: nowrap !important;
}
.backProject :deep(.el-page-header__content) {
  text-align: left !important;
}
.outdoor-filter-flow.terminal-filter-flow .el-form-item .el-button {
  margin-left: 0 !important;
}

.ol-popup-num {
  position: absolute;
  background-color: white;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
  padding: 15px 5px;
  border-radius: 10px;
  border: 1px solid #cccccc;
  bottom: 12px;
  left: -50px;
  min-width: 280px;
}
.ol-popup-num:after,
.ol-popup-num:before {
  top: 100%;
  border: solid transparent;
  content: " ";
  height: 0;
  width: 0;
  position: absolute;
  pointer-events: none;
}
.ol-popup-num:after {
  border-top-color: white;
  border-width: 10px;
  left: 48px;
  margin-left: -10px;
}
.ol-popup-num:before {
  border-top-color: #cccccc;
  border-width: 11px;
  left: 48px;
  margin-left: -11px;
}
.ol-popup-closer-num {
  text-decoration: none;
  position: absolute;
  top: 2px;
  right: 8px;
}
.ol-popup-closer-num:after {
  content: "✖";
}
</style>
<style>
/* Table styling */
.popup-table {
  width: 100%;
  border-collapse: collapse; /* Ensure no space between cells */
  table-layout: fixed; /* Ensure equal column width */
}

.popup-table td {
  padding: 8px;
  text-align: center;
  cursor: pointer;
}

/* Adding borders only between specific columns and rows */
.popup-table tr:first-child td {
  border-bottom: 1px solid #ddd; /* First row has bottom border */
}

.popup-table td:nth-child(1),
.popup-table td:nth-child(2) {
  border-right: 1px solid #ddd; /* Border between first and second column */
}

.popup-table td:nth-child(2),
.popup-table td:nth-child(3) {
  border-left: 1px solid #ddd; /* Border between second and third column */
}
</style>
