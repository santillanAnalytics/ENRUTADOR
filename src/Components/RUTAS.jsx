import { useState, useEffect } from "react";

import {
  GoogleMap,
  DirectionsRenderer,
  Marker,
  useJsApiLoader,
} from "@react-google-maps/api";

const center = {
  lat: 21.122,
  lng: -101.68,
};

const mapContainerStyle = {
  width: "100%",
  height: "520px",
};

/////////////////////////////////////////////////////
  

export default function RUTAS() {
  const [miUbicacion, setMiUbicacion] = useState(null);

  useEffect(() => {
    const watchId =
      navigator.geolocation.watchPosition(
        (pos) => {
          setMiUbicacion({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        (err) => console.error(err),
        {
          enableHighAccuracy: true,
        }
      );

    return () =>
      navigator.geolocation.clearWatch(
        watchId
      );
  }, []);

  const [direcciones, setDirecciones] =
    useState("");

  const [moras, setMoras] =
    useState([]);

  const [ruta, setRuta] =
    useState(null);

  const [orden, setOrden] =
    useState([]);

  const [distancia, setDistancia] =
    useState("");

  const [tiempo, setTiempo] =
    useState("");

  const [cargando, setCargando] =
    useState(false);

  const [navegacionActiva, setNavegacionActiva] =
    useState(false);

  const generarId = () =>
    `${Date.now()}-${Math.random()
      .toString(16)
      .slice(2)}`;

  const crearMora = ({
    nombre,
    direccion,
    lat,
    lng,
  }) => ({
    id: generarId(),
    nombre,
    direccion,
    lat,
    lng,
  });

  const { isLoaded, loadError } =
    useJsApiLoader({
      id: "google-map-script",

      // MUEVE ESTO A UN .env
      googleMapsApiKey:
        "AIzaSyAxZUpPi260dPctsrn8SUoh44pEi71aKAs",
    });

  const moraIcon = {
    url:
      "data:image/svg+xml;charset=UTF-8," +
      encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg"
           width="50"
           height="50">
        <text y="40"
              font-size="40">
          🍇
        </text>
      </svg>
    `),
  };

  const cargarUbicaciones =
    async () => {
      if (!window.google) return;

      setCargando(true);

      try {
        const geocoder =
          new window.google.maps.Geocoder();

        const lista =
          direcciones
            .split(";")
            .map((x) =>
              x.trim()
            )
            .filter(Boolean);

        if (
          lista.length === 0
        ) {
          alert(
            "Ingresa al menos una dirección"
          );
          return;
        }

        const resultados =
          [];

        for (const direccion of lista) {
          const result =
            await new Promise(
              (
                resolve,
                reject
              ) => {
                geocoder.geocode(
                  {
                    address:
                      direccion,
                  },
                  (
                    results,
                    status
                  ) => {
                    if (
                      status ===
                      "OK"
                    ) {
                      resolve(
                        results[0]
                      );
                    } else {
                      reject(
                        status
                      );
                    }
                  }
                );
              }
            );

          resultados.push(
            crearMora({
              nombre: direccion,
              direccion:
                result.formatted_address,
              lat:
                result.geometry.location.lat(),
              lng:
                result.geometry.location.lng(),
            })
          );
        }




        setMoras(
          (prev) => [
            ...prev,
            ...resultados,
          ]
        );
      } catch (error) {
        console.error(
          error
        );

        alert(
          "Error localizando direcciones"
        );
      } finally {
        setCargando(
          false
        );
      }
    };

  const handleMapClick =
    async (e) => {
      const lat =
        e.latLng.lat();
      const lng =
        e.latLng.lng();

      let direccion =
        `${lat.toFixed(
          6
        )}, ${lng.toFixed(
          6
        )}`;

      if (window.google) {
        const geocoder =
          new window.google.maps.Geocoder();

        direccion =
          await new Promise(
            (
              resolve
            ) => {
              geocoder.geocode(
                {
                  location: {
                    lat,
                    lng,
                  },
                },
                (
                  results,
                  status
                ) => {
                  if (
                    status ===
                      "OK" &&
                    results[0]
                  ) {
                    resolve(
                      results[0]
                        .formatted_address
                    );
                  } else {
                    resolve(
                      direccion
                    );
                  }
                }
              );
            }
          );
      }

      setMoras(
        (prev) => [
          ...prev,
          crearMora({
            nombre:
              `Mora ${
                prev.length +
                1
              }`,
            direccion,
            lat,
            lng,
          }),
        ]
      );
    };

  const calcularRuta = () => {
    if (!window.google)
      return;

    const puedeUno =
      miUbicacion
        ? moras.length >= 1
        : moras.length >= 2;

    if (!puedeUno) {
      alert(
        miUbicacion
          ? "Agrega al menos una mora para navegar"
          : "Se necesitan al menos 2 moras"
      );
      return;
    }

    const destino =
      moras[
        moras.length - 1
      ];

    const waypointsMoras =
      miUbicacion
        ? moras.slice(0, -1)
        : moras.slice(1, -1);

    const origin =
      miUbicacion
        ? {
            lat: miUbicacion.lat,
            lng: miUbicacion.lng,
          }
        : {
            lat: moras[0].lat,
            lng: moras[0].lng,
          };

    const waypoints =
      waypointsMoras.map(
        (mora) => ({
          location: {
            lat: mora.lat,
            lng: mora.lng,
          },
          stopover: true,
        })
      );

    const service =
      new window.google.maps.DirectionsService();

    service.route(
      {
        origin,

        destination: {
          lat:
            destino.lat,
          lng:
            destino.lng,
        },

        waypoints,

        optimizeWaypoints:
          true,

        travelMode:
          window.google.maps.TravelMode.DRIVING,
      },

      (
        result,
        status
      ) => {
        if (
          status ===
          "OK"
        ) {
          setRuta(
            result
          );

          const route =
            result
              .routes[0];

          let metros = 0;
          let segundos = 0;

          route.legs.forEach(
            (
              leg
            ) => {
              metros +=
                leg.distance.value;

              segundos +=
                leg.duration.value;
            }
          );

          setDistancia(
            (
              metros /
              1000
            ).toFixed(
              2
            ) +
              " km"
          );

          setTiempo(
            Math.round(
              segundos /
                60
            ) +
              " min"
          );

          const ordenFinal = [];

          if (!miUbicacion) {
            ordenFinal.push({
              id: moras[0].id,
              nombre:
                moras[0].nombre ||
                "Origen",
              direccion:
                moras[0].direccion ||
                `${moras[0].lat.toFixed(
                  6
                )}, ${moras[0].lng.toFixed(
                  6
                )}`,
            });
          }

          route.waypoint_order.forEach(
            (
              i
            ) => {
              const mora =
                waypointsMoras[
                  i
                ];

              ordenFinal.push({
                id: mora.id,
                nombre:
                  mora.nombre ||
                  `Mora ${
                    i + 1
                  }`,
                direccion:
                  mora.direccion ||
                  `${mora.lat.toFixed(
                    6
                  )}, ${mora.lng.toFixed(
                    6
                  )}`,
              });
            }
          );

          ordenFinal.push({
            id: destino.id,
            nombre:
              destino.nombre ||
              "Destino",
            direccion:
              destino.direccion ||
              `${destino.lat.toFixed(
                6
              )}, ${destino.lng.toFixed(
                6
              )}`,
          });




          setOrden(
            ordenFinal
          );
          setNavegacionActiva(
            true
          );
        } else {
          alert(
            "Error calculando ruta: " +
              status
          );
        }
      }
    );
  };

  const quitarMoraActual = () => {
    if (orden.length === 0)
      return;

    const idActual =
      orden[0].id;

    setMoras(
      (prev) =>
        prev.filter(
          (mora) =>
            mora.id !==
            idActual
        )
    );
  };

  const toggleNavegacion = () => {
    if (!navegacionActiva) {
      // si no hay orden generado, intentar calcular la ruta primero
      if (orden.length === 0) {
        calcularRuta();
        // calcularRuta activará `setNavegacionActiva(true)` cuando la ruta se obtenga
      } else {
        setNavegacionActiva(true);
      }
    } else {
      setNavegacionActiva(false);
    }
  };

  useEffect(() => {
    if (
      !navegacionActiva ||
      !isLoaded ||
      !window.google ||
      moras.length === 0
    ) {
      return;
    }

    calcularRuta();
  }, [
    miUbicacion,
    moras,
    isLoaded,
    navegacionActiva,
  ]);

  const limpiarTodo =
    () => {
      setMoras([]);
      setRuta(null);
      setOrden([]);
      setDistancia("");
      setTiempo("");
      setNavegacionActiva(
        false
      );
    };

  if (loadError)
    return (
      <div>
        Error cargando
        Google Maps
      </div>
    );

  if (!isLoaded)
    return (
      <div>
        Cargando mapa...
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8 pt-24 sm:pt-28">
      <div className="mx-auto max-w-6xl rounded-[2rem] bg-white shadow-[0_30px_80px_rgba(0,54,138,0.12)] p-6 sm:p-8">
        <div className="mb-6 mt-6 sm:mt-10 lg:mt-12 rounded-[2rem] bg-gradient-to-r from-[#00368a] via-[#1f69c3] to-[#0077d6] p-6 text-white shadow-xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">
                Optimizador de Rutas
              </h1>
              <p className="mt-2 max-w-xl text-sm text-slate-100 sm:text-base">
                Tu ubicación actual siempre es el punto de partida. Haz clic en el mapa para agregar paradas y optimiza la ruta con dirección completa.
              </p>
            </div>
            <div className="rounded-3xl bg-white/10 p-4 text-sm text-slate-100 shadow-inner sm:text-right">
              <div className="font-semibold">
                Ubicación actual
              </div>
              {miUbicacion ? (
                <div className="mt-1 leading-tight">
                  <div>Lat: {miUbicacion.lat.toFixed(5)}</div>
                  <div>Lng: {miUbicacion.lng.toFixed(5)}</div>
                </div>
              ) : (
                <div className="mt-1 text-slate-200">Cargando posición...</div>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.8fr_1fr]">
          <div className="rounded-[1.5rem] overflow-hidden border border-slate-200 bg-slate-100 shadow-lg">
            <GoogleMap
              mapContainerStyle={
                mapContainerStyle
              }
              center={
                miUbicacion || center
              }
              zoom={11}
              onClick={handleMapClick}
            >
              {miUbicacion && (
                <Marker
                  position={miUbicacion}
                  label="🚗"
                />
              )}

              {moras.map(
                (
                  mora,
                  index
                ) => (
                  <Marker
                    key={
                      mora.id ||
                      index
                    }
                    position={{
                      lat:
                        mora.lat,
                      lng:
                        mora.lng,
                    }}
                    icon={
                      moraIcon
                    }
                    draggable
                    label={{
                      text:
                        String(
                          index +
                            1
                        ),
                      color:
                        "white",
                      fontWeight:
                        "bold",
                    }}
                    onDragEnd={(
                      e
                    ) => {
                      const nuevas =
                        [
                          ...moras,
                        ];

                      nuevas[
                        index
                      ] = {
                        ...nuevas[
                          index
                        ],
                        lat:
                          e.latLng.lat(),
                        lng:
                          e.latLng.lng(),
                      };

                      setMoras(
                        nuevas
                      );
                    }}
                    onDblClick={() => {
                      setMoras(
                        moras.filter(
                          (
                            _,
                            i
                          ) =>
                            i !==
                            index
                        )
                      );
                    }}
                  />
                )
              )}

              {ruta && (
                <DirectionsRenderer
                  directions={
                    ruta
                  }
                />
              )}
            </GoogleMap>
          </div>

          <div className="space-y-6">
            <div className="rounded-[1.5rem] bg-white p-5 shadow-lg shadow-slate-200/60">
              <h2 className="font-semibold text-slate-900 mb-3 text-lg">
                Direcciones
              </h2>

              <textarea
                rows={5}
                value={
                  direcciones
                }
                onChange={(
                  e
                ) =>
                  setDirecciones(
                    e.target
                      .value
                  )
                }
                className="w-full resize-none rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#00368a] focus:ring-2 focus:ring-[#00368a]/20"
                placeholder={`León Guanajuato;
Plaza Mayor León;
Parque Metropolitano León;
Aeropuerto BJX`}
              />

              <div className="flex flex-wrap gap-3 mt-4">
                <button
                  onClick={
                    cargarUbicaciones
                  }
                  disabled={
                    cargando
                  }
                  className="rounded-3xl bg-[#2a0a72] px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-[#2a0a72]/15 transition hover:bg-[#3e20a7] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Ver Moras 🍇
                </button>

                <button
                  onClick={
                    calcularRuta
                  }
                  className="rounded-3xl bg-[#00368a] px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-[#00368a]/15 transition hover:bg-[#002f73]"
                >
                  Optimizar Ruta
                </button>

                <button
                  onClick={toggleNavegacion}
                  disabled={
                    !miUbicacion && moras.length < 2 && orden.length === 0
                  }
                  className="rounded-3xl bg-[#0077d6] px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-[#0077d6]/15 transition hover:bg-[#0066b3] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {navegacionActiva ? "Detener Navegación" : "Iniciar Navegación"}
                </button>

                <button
                  onClick={
                    limpiarTodo
                  }
                  className="rounded-3xl bg-[#d6005e] px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-[#d6005e]/15 transition hover:bg-[#b50052]"
                >
                  Limpiar
                </button>

                <button
                  onClick={
                    quitarMoraActual
                  }
                  disabled={
                    orden.length ===
                    0
                  }
                  className="rounded-3xl bg-[#00a7e6] px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-[#00a7e6]/15 transition hover:bg-[#008cc8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Quitar parada actual
                </button>
              </div>

              {navegacionActiva && (
                <p className="mt-3 text-sm text-slate-600">
                  Navegación en tiempo real activa.
                </p>
              )}
            </div>

            {orden.length > 0 && (
              <div className="rounded-[1.5rem] bg-white p-5 shadow-lg shadow-slate-200/60">
                <h2 className="text-xl font-bold mb-3 text-slate-900">
                  Ruta Optimizada
                </h2>

                <p className="text-slate-700">
                  <strong>Distancia:</strong> {distancia}
                </p>

                <p className="text-slate-700 mt-2">
                  <strong>Tiempo:</strong> {tiempo}
                </p>

                <p className="mt-4 font-semibold text-slate-900">
                  Orden recomendado:
                </p>

                <ol className="list-decimal pl-6 mt-3 space-y-3">
                  {orden.map(
                    (
                      item,
                      index
                    ) => (
                      <li
                        key={
                          item.id ||
                          index
                        }
                        className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm"
                      >
                        <div className="font-semibold text-slate-900">
                          {item.nombre}
                        </div>
                        <div className="mt-1 text-sm text-slate-600">
                          {item.direccion}
                        </div>
                      </li>
                    )
                  )}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}