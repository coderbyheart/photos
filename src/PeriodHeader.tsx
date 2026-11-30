import type { ComponentChildren } from "preact"
import styled from "styled-components"
import { ChevronLeft } from "./icons/ChevronLeft"
import { ChevronRight } from "./icons/ChevronRight"

const Header = styled.header`
  color: var(--text-color-light);
  text-align: center;
  margin: 2rem 1rem;
  a {
    color: inherit;
    text-decoration: none;
  }
  h1 {
    font-size: 24px;
    margin: 0;
    @media (min-width: ${(props) => props.theme.mobileBreakpoint}) {
      font-size: 40px;
    }
  }
  p {
    margin: 0.5rem 0;
  }
`

const Title = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  @media (min-width: ${(props) => props.theme.mobileBreakpoint}) {
    gap: 1rem;
  }
`

const Adjacent = styled.a`
  display: flex;
  align-items: center;
  font-family: var(--headline-font-family);
  font-size: 14px;
  opacity: 0.6;
  min-width: 2rem;
  span {
    display: none;
  }
  @media (min-width: ${(props) => props.theme.mobileBreakpoint}) {
    min-width: 6rem;
    span {
      display: inline;
    }
  }
  &:first-child {
    justify-content: flex-end;
  }
  &:hover {
    opacity: 1;
  }
  svg {
    height: 20px;
    width: 20px;
  }
`

const Placeholder = styled.span`
  min-width: 2rem;
  @media (min-width: ${(props) => props.theme.mobileBreakpoint}) {
    min-width: 6rem;
  }
`

export type PeriodLink = { href: string; label: string }

export const PeriodHeader = ({
  title,
  prev,
  next,
  children,
}: {
  title: string
  prev?: PeriodLink
  next?: PeriodLink
  children?: ComponentChildren
}) => (
  <Header>
    <Title>
      {prev ? (
        <Adjacent href={prev.href} title={prev.label}>
          <ChevronLeft />
          <span>{prev.label}</span>
        </Adjacent>
      ) : (
        <Placeholder />
      )}
      <h1>{title}</h1>
      {next ? (
        <Adjacent href={next.href} title={next.label}>
          <span>{next.label}</span>
          <ChevronRight />
        </Adjacent>
      ) : (
        <Placeholder />
      )}
    </Title>
    {children}
  </Header>
)

export const PeriodNav = styled.nav`
  font-family: var(--headline-font-family);
  font-size: 14px;
  margin: 1rem auto 0 auto;
  max-width: var(--content-max-width);
  line-height: 2;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  column-gap: 1.25rem;
  a {
    white-space: nowrap;
    opacity: 0.8;
    &:hover {
      opacity: 1;
    }
  }
  span {
    font-weight: var(--headline-thin-font-weight);
    font-size: 80%;
    padding-left: 0.25rem;
  }
`
