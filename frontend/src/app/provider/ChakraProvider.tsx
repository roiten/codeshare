import {ChakraProvider, createSystem, defaultConfig} from "@chakra-ui/react";
import {theme} from "@/shared/theme";

/**
 * createSystem принимает конфиги вариативно и мержит их.
 * Порядок важен: сначала defaultConfig (вся базовая тема Chakra),
 * затем наш theme — он доопределяет/переопределяет z-index слои.
 *
 * В Chakra v3 НЕТ отдельного PortalManager/ChakraBaseProvider —
 * слои управляются семантическими токенами zIndex прямо в системе.
 * Portal рендерит контент в <body>, а компоненты берут z-index из токенов.
 */
const system = createSystem(defaultConfig, theme);

function ChakraProviderWrapper({children}: { children: React.ReactNode }) {
    return <ChakraProvider value={system}>{children}</ChakraProvider>;
}

export {
    ChakraProviderWrapper,
}
