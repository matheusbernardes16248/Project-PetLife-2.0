// Section é um componente de organização de layout, serve para agrupar uma parte da tela, em blocos
// É útil quando a tela tem blocos como 'vacinas', 'medicamentos, 'diário do pet', 'meus pets' e cada bloco pode virar uma section 

import React from 'react'; import { StyleSheet, Text, View, ViewProps } from 'react-native'; 
import { Colors, FontFamily, Spacing, Typography } from '@/constants/theme';

type SectionProps = ViewProps & {  //o section aceita todas as props normais de uma view e as props extras title, subtitle e rightSlot
    title?: string; 
    subtitle?: string; 
    rightSlot?: React.ReactNode; 
}; 

export function Section({ 
    title, //título principal da seção (vacinas, histórico clínico etc.)
    subtitle, //texto complementar abaixo do título
    rightSlot, // área opcional á direita do cabeçalho (para botões adicionar, editar, ver tudo, para badges, contador etc.)
    children, // o conteúdo em si da seção (cards, inputs, listas, buttons etc.)
    style, //permite substituir ou complementar um estilo externo da seção
    ...props 
}: SectionProps) { 
    
    return ( //container principal que cria a caixa externa de seção
    <View style={[styles.wrapper, style]} {...props}> 
         {(title || subtitle || rightSlot) ? ( //renderiza o cabeçalho se existir ao menos um title, subtitle e/ou rightSlot
             <View style={styles.header}> 
                 <View style={styles.headerText}> 
                    {title ? <Text style={styles.title}>{title}</Text> : null}
                    {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null} 
                    </View>
                    
                    {rightSlot ? <View>{rightSlot}</View> : null} 
                    </View> 
                    ) : null} 
                    
                    <View style={styles.content}>{children}</View> 
                </View> 
    ); 
} 

const styles = StyleSheet.create({
    wrapper: { //cria espaço entre o cabeçalho e o conteúdo (o header fica separado do conteúdo com um gap)
        gap: Spacing.md, 
    }, 
    header: { //organiza o cabeçalho horizontalmente
        flexDirection: 'row', 
        alignItems: 'flex-start', 
        justifyContent: 'space-between', 
        gap: Spacing.md, 
    }, 
    headerText: { //faz a área de textos ocupar o espaço disponível
        flex: 1, 
        gap: Spacing.xs, 
    }, 
    title: { //estilo do título da seção
        fontSize: Typography.lg,
        fontWeight: '700',
        color: Colors.black,
        fontFamily: FontFamily.primary,
    },
    subtitle: { //estilo do subtítulo da seção
        fontSize: Typography.sm,
        color: Colors.textMuted,
        lineHeight: 20,
        fontFamily: FontFamily.body,
    },
    content: { //cria espaçamento entre os filhos da seção (entre os conteúdos)
        gap: Spacing.md, 
    }, 
});