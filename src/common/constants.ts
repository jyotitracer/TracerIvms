import { Capacitor } from '@capacitor/core';
import storage from '@/services/storagefile';


//
// STEP 1: Pick the correct key depending on platform + country
//

declare global {
  interface Window {
    NativeBridge: any;
  }
}



//
// STEP 2: Constants class for all common values
//
class Constants {
  public static First_API_URL = "https://www.tracerivms.com/tbe01_new/index.php/api/v1/getDomain/getDomain";
  public static Url_Prefix = "https://";
  public static Url_Postfix = "/tbe01_new/index.php/api/v1/";


  public static PROD_VER = false;
  public static VER_STR = "4.01";
  public static DEBUG = false;
  public static TIMEOUT_MS = 180000;
  public static MODE = "DEV"; // "LIVE" "DEV"

  public static CONT = {
    Login_Contro: "login",
    Mobile_Contro: "mob_api_v4",
  };

  public static CMD = {
    LOGIN: "login",
    Req_Group: "req_group",
   Req_Group_v1: "req_group_v1",
   req_group_vehicle:"req_group_vehicle",

      req_all_veh:"req_all_veh",


    Req_Dash_All: "req_dash_per",
    Req_Color: "req_sts_clr",
    Req_Vehi_info: "req_veh_info",
    Req_Vehi_trip: "req_veh_trip",
    Req_trip_path: "req_trip_path",
    Req_Noti: "req_noti",
    Req_Event_List: "req_event_list",
    Req_Event_Report: "req_event_report",
    Req_Fuel_Efficiency_Report: "req_fuel_report",
    Req_Fill_Drop_Report: "req_fill_drop_infuel",
    Req_Fill_Drop: "req_fill_drop",
    Req_Fuel_graph: "req_fuelgraph",
    Req_Take_Tour: "req_help_screen",
    LOGOUT: "logout",
  };

  // Fallback status palette only. The API colours fetched through
  // req_sts_clr are stored at login and applied by src/services/statusColors.ts.
  public static Veh_color = {
    Key_Active_Color: '#2E9E5B',
    key_Stopped_Color: '#2F7DE1',
    Key_Offline_Color: '#9AA5A7',
    Key_Idle_Color: '#E08A2E',
    Key_Towing_Color: '#E08A2E'
  };

  public static storageValue = {
    Key_Todays: 'todaysData',
    Key_TodaysGroup: 'todaysGroupData',
    key_date_today: 'todaydate',

    Key_Month: 'MonthsData',
    Key_MonthGroup: 'MonthsGroupData',

    key_date_from: 'fromdate',
    key_date_to: 'todate',
    Key_Fav_data: 'favItem',

        Key_GroupAPI_v1: "groupApi_v1",
          key_VehicleDetails_v1: "vehicledtlstatus_v1",
       key_GroupWithStatus_v1:"groupnamestatus_v1",

    key_Fuel_GroupWithStatus_v1: "fuelgroupnamestatus_v1",
    key_Fuel_VehicleDetails_v1: "fuelvehicledtlstatus_v1",

    key_Map_GroupWithStatus_v1: "mapgroupnamestatus_v1",
    Key_Fav_data_group_v1: 'favItemGroup_v1',

    Key_GroupAPI: "groupApi",
    key_GroupWithStatus: "groupnamestatus",
    key_VehicleDetails: "vehicledtlstatus",

    key_Fuel_GroupWithStatus: "fuelgroupnamestatus",
    key_Fuel_VehicleDetails: "fuelvehicledtlstatus",

    key_Map_GroupWithStatus: "mapgroupnamestatus",
    Key_Fav_data_group: 'favItemGroup'
  };

  public static eventType = {
    Event_Type_Moving: "1",
    Event_Type_Idel: "2",
    Event_Type_Stopped: "3",
    Event_Type_NoData: "7",
    Event_Type_IG_ON_NoGPS: "5",
    Event_Type_IG_OFF_NoGPS: "6",
  };
}

export default Constants;
