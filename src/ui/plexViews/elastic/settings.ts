/** Elastic Canvas settings reuse the registered view queue and native folder/slider controls. */
import type {CanvasViewSettingsContribution} from "../settingsContributions";

export const elasticSettingsContribution: CanvasViewSettingsContribution = {
  id: "elastic",
  folderFields: ["folder"],
  /** Changes apply to the next save destination or interaction; opening Settings writes nothing. */
  items: ({translate, key}) => [
    {name: translate("elastic.folder"), control: {type: "text", key: key("folder")}},
    {name: translate("elastic.autosave"), control: {type: "toggle", key: key("autosave")}},
    {name: translate("elastic.parallel"), control: {type: "dropdown", key: key("parallelEditing"), options: {
      ask: translate("elastic.ask"), lock: translate("elastic.lockAlways"), allow: translate("elastic.allowAlways"),
    }}},
    {name: translate("elastic.attenuation"), control: {type: "slider", key: key("attenuation"), min: 0, max: 1, step: 0.05}},
    {name: translate("elastic.alwaysShowGates"), control: {type: "toggle", key: key("alwaysShowGates")}},
  ],
};
