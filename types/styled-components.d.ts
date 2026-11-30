import "styled-components"

declare module "styled-components" {
  export interface DefaultTheme {
    mobileBreakpoint: string
    desktopBreakpoint: string
  }
}
