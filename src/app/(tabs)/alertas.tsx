// RF-30 a RF-34: alertas de inseguridad. Responsable: Carlos.
// Hecho: lista, formulario para registrar (RF-30) y confirmar/desmentir (RF-34).
// Falta: mostrarlas en el mapa (RF-31) junto con José y notificar cercanía (RF-33).
import { useEffect, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { escuchar } from '../../services/db';
import type { Alerta } from '../../types/modelos';
import FormularioAlerta from '../../components/FormularioAlerta';
import TarjetaAlerta from '../../components/TarjetaAlerta';
import { estilos } from '../../constants/tema';
import { coordenadaDeParametros } from '../../lib/puntos';
import { soloVisibles } from '../../lib/moderacion'; // RF-45 (T-18)

export default function Alertas() {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [abiertoAMano, setAbiertoAMano] = useState(false);
  const [enMapa, setEnMapa] = useState(false);

  // "Reportar alerta aquí" en el mapa llega con lat y lon: el formulario se abre con ese lugar marcado.
  // Se calcula sin useEffect: está abierto si llegó un lugar que el docente todavía no cerró.
  const { lat, lon } = useLocalSearchParams<{ lat?: string; lon?: string }>();
  const desdeMapa = coordenadaDeParametros(lat, lon);
  const llegada = desdeMapa ? `${lat},${lon}` : '';
  const [llegadaCerrada, setLlegadaCerrada] = useState('');
  const porMapa = llegada !== '' && llegada !== llegadaCerrada;
  const formularioAbierto = abiertoAMano || porMapa;

  function cerrarFormulario() {
    setAbiertoAMano(false);
    setLlegadaCerrada(llegada);
  }

  useEffect(() => escuchar<Alerta>('alertas', (a) => setAlertas(soloVisibles(a).sort((x, y) => y.fecha - x.fecha))), []);

  return (
    <View style={estilos.contenedor}>
      <FlatList
        data={alertas}
        keyExtractor={(a) => a.id}
        keyboardShouldPersistTaps="handled"
        scrollEnabled={!enMapa}
        // iOS: la barra de título es translúcida; así la lista empieza debajo de ella
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={
          <>
            <Text style={{ marginBottom: 12 }}>
              Reportes de la comunidad docente. No sustituyen a las autoridades.
            </Text>
            <Pressable style={[estilos.boton, { marginBottom: 12 }]} onPress={() => (formularioAbierto ? cerrarFormulario() : setAbiertoAMano(true))}>
              <Text style={estilos.textoBoton}>{formularioAbierto ? 'Cancelar' : 'Registrar alerta'}</Text>
            </Pressable>
            {formularioAbierto && (
              <FormularioAlerta
                // key: si llega otro lugar desde el mapa, el formulario se crea de nuevo con ese lugar
                key={porMapa ? llegada : 'pestaña'}
                ubicacionInicial={porMapa ? desdeMapa : null}
                onTocandoMapa={setEnMapa}
                alTerminar={cerrarFormulario}
              />
            )}
          </>
        }
        ListEmptyComponent={<Text>No hay alertas registradas.</Text>}
        renderItem={({ item }) => <TarjetaAlerta alerta={item} />}
      />
    </View>
  );
}
