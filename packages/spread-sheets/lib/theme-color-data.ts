/* --------------------------------------------------------- built-in data */

// [background1, background2, text1, text2, accent1..6, hyperlink, followedHyperlink]
// Read from the trial through `ThemeColors.X.toJSON()` (public API).
export const COLOR_DATA: Record<string, [string, string, string, string, string, string, string, string, string, string, string, string]> = {
  Default: ['#FFFFFF', '#EEECE1', '#000000', '#1F497D', '#4F81BD', '#C0504D', '#9BBB59', '#8064A2', '#4BACC6', '#F79646', '#0000FF', '#800080'],
  Office: ['#FFFFFF', '#E7E6E6', '#000000', '#44546A', '#5B9BD5', '#ED7D31', '#A5A5A5', '#FFC000', '#4472C4', '#70AD47', '#0563C1', '#954F72'],
  Office2007: ['#FFFFFF', '#EEECE1', '#000000', '#1F497D', '#4F81BD', '#C0504D', '#9BBB59', '#8064A2', '#4BACC6', '#F79646', '#0000FF', '#800080'],
  Apex: ['#FFFFFF', '#C9C2D1', '#000000', '#69676D', '#CEB966', '#9CB084', '#6BB1C9', '#6585CF', '#7E6BC9', '#A379BB', '#410082', '#932968'],
  Aspect: ['#FFFFFF', '#E3DED1', '#000000', '#323232', '#F07F09', '#9F2936', '#1B587C', '#4E8542', '#604878', '#C19859', '#6B9F25', '#B26B02'],
  Concourse: ['#FFFFFF', '#DEF5FA', '#000000', '#464646', '#2DA2BF', '#DA1F28', '#EB641B', '#39639D', '#474B78', '#7D3C4A', '#FF8119', '#44B9E8'],
  Civic: ['#FFFFFF', '#C5D1D7', '#000000', '#646B86', '#D16349', '#CCB400', '#8CADAE', '#8C7B70', '#8FB08C', '#D19049', '#00A3D6', '#694F07'],
  Oriel: ['#FFFFFF', '#FFF39D', '#000000', '#575F6D', '#FE8637', '#7598D9', '#B32C16', '#F5CD2D', '#AEBAD5', '#777C84', '#D2611C', '#3B435B'],
  Origin: ['#FFFFFF', '#DDE9EC', '#000000', '#464653', '#727CA3', '#9FB8CD', '#D2DA7A', '#FADA7A', '#B88472', '#8E736A', '#B292CA', '#6B5680'],
  Paper: ['#FFFFFF', '#FEFAC9', '#000000', '#444D26', '#A5B592', '#F3A447', '#E7BC29', '#D092A7', '#9C85C0', '#809EC2', '#8E58B6', '#7F6F6F'],
  Solstice: ['#FFFFFF', '#E7DEC9', '#000000', '#4F271C', '#3891A7', '#FEB80A', '#C32D2E', '#84AA33', '#964305', '#475A8D', '#8DC765', '#AA8A14'],
  Technic: ['#FFFFFF', '#D4D2D0', '#000000', '#3B3B3B', '#6EA0B0', '#CCAF0A', '#8D89A4', '#748560', '#9E9273', '#7E848D', '#00C8C3', '#A116E0'],
  Trek: ['#FFFFFF', '#FBEEC9', '#000000', '#4E3B30', '#F0A22E', '#A5644E', '#B58B80', '#C3986D', '#A19574', '#C17529', '#AD1F1F', '#FFC42F'],
  Urban: ['#FFFFFF', '#DEDEDE', '#000000', '#424456', '#53548A', '#438086', '#A04DA3', '#C4652D', '#8B5D3D', '#5C92B5', '#67AFBD', '#C2A874'],
  Verve: ['#FFFFFF', '#D2D2D2', '#000000', '#666666', '#FF388C', '#E40059', '#9C007F', '#68007F', '#005BD3', '#00349E', '#17BBFD', '#FF79C2'],
  Equity: ['#FFFFFF', '#E9E5DC', '#000000', '#696464', '#D34817', '#9B2D1F', '#A28E6A', '#956251', '#918485', '#855D5D', '#CC9900', '#96A9A9'],
  Flow: ['#FFFFFF', '#DBF5F9', '#000000', '#04617B', '#0F6FC6', '#009DD9', '#0BD0D9', '#10CF9B', '#7CCA62', '#A5C249', '#E2D700', '#85DFD0'],
  Foundry: ['#FFFFFF', '#EAEBDE', '#000000', '#676A55', '#72A376', '#B0CCB0', '#A8CDD7', '#C0BEAF', '#CEC597', '#E8B7B7', '#DB5353', '#903638'],
  Median: ['#FFFFFF', '#EBDDC3', '#000000', '#775F55', '#94B6D2', '#DD8047', '#A5AB81', '#D8B25C', '#7BA79D', '#968C8C', '#F7B615', '#704404'],
  Metro: ['#FFFFFF', '#D6ECFF', '#000000', '#4E5B6F', '#7FD13B', '#EA157A', '#FEB80A', '#00ADDC', '#738AC8', '#1AB39F', '#EB8803', '#5F7791'],
  Module: ['#FFFFFF', '#D4D4D6', '#000000', '#5A6378', '#F0AD00', '#60B5CC', '#E66C7D', '#6BB76D', '#E88651', '#C64847', '#168BBA', '#680000'],
  Opulent: ['#FFFFFF', '#F4E7ED', '#000000', '#B13F9A', '#B83D68', '#AC66BB', '#DE6C36', '#F9B639', '#CF6DA4', '#FA8D3D', '#FFDE66', '#D490C5'],
};
