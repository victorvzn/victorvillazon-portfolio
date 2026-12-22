---
title: 'Qué es Kubernetes, explicado para quien ya conoce Docker'
description: 'Docker ejecuta contenedores; Kubernetes los gestiona a escala. Pods, deployments, services e ingress explicados sin humo, un ejemplo de YAML, cómo probarlo en local y por qué probablemente no lo necesitas (todavía).'
date: 2026-12-22
series: devops
tags: [DevOps, Kubernetes, Docker]
draft: false
---

Ya sabes empaquetar tu API en una imagen de Docker y levantarla con `docker run`. Ahora imagina que necesitas:

- **10 copias** de la API para aguantar el tráfico.
- Que si una **se cae**, se levante otra sola.
- Repartir las peticiones entre todas.
- Actualizar a una versión nueva **sin cortar el servicio**.
- Repartir los contenedores entre **varios servidores**.

Hacer todo eso a mano es una pesadilla. **Kubernetes** (también escrito **K8s**: una K, 8 letras y una s) es la herramienta que lo hace por ti. Es un **orquestador de contenedores**.

> Necesitas conocer Docker. Si no, empieza por **Docker desde cero** y **Dockerfile: empaqueta tu API de Node en una imagen**.

## La idea clave: estado deseado

En Kubernetes no das órdenes ("arranca un contenedor"). **Describes el estado que quieres** ("quiero 3 copias de la API, versión 1.4") en archivos YAML, y Kubernetes trabaja **continuamente** para que la realidad coincida con lo que pediste.

Si un contenedor muere, Kubernetes ve que hay 2 en vez de 3 y **levanta otro**. Si un servidor entero se apaga, mueve sus contenedores a otros servidores. Nadie tiene que despertarse a las 3 de la mañana para hacerlo.

## Las piezas principales

| Concepto | Qué es | Analogía |
| --- | --- | --- |
| **Cluster** | El conjunto de máquinas que gestiona Kubernetes | Un edificio de oficinas |
| **Node** | Cada máquina (física o virtual) del cluster | Cada planta |
| **Pod** | La unidad mínima: uno o varios contenedores que van juntos | Una oficina |
| **Deployment** | Define cuántas copias de un pod quieres y cómo actualizarlas | El jefe que se asegura de que siempre haya 3 personas atendiendo |
| **Service** | Una dirección fija que reparte el tráfico entre los pods | La recepción, que te manda a quien esté libre |
| **Ingress** | La puerta de entrada desde internet: dominios y rutas | La puerta principal del edificio |
| **ConfigMap / Secret** | Configuración y secretos que se inyectan en los pods | Los manuales y las llaves |

Los pods son **efímeros**: aparecen y desaparecen, cambian de IP. Por eso nunca hablas con un pod directamente, sino con un **Service**.

## Un ejemplo de YAML

Así se describe una API con 3 copias y un servicio para acceder a ellas:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-tienda
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api-tienda
  template:
    metadata:
      labels:
        app: api-tienda
    spec:
      containers:
        - name: api
          image: miusuario/api-tienda:1.4.0
          ports:
            - containerPort: 3000
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: api-secretos
                  key: database-url
          readinessProbe:
            httpGet:
              path: /health
              port: 3000
          resources:
            requests:
              cpu: 100m
              memory: 128Mi
            limits:
              memory: 256Mi
---
apiVersion: v1
kind: Service
metadata:
  name: api-tienda
spec:
  selector:
    app: api-tienda
  ports:
    - port: 80
      targetPort: 3000
```

Algunas cosas que se ven aquí:

- **`replicas: 3`**: el estado deseado.
- **`selector` y `labels`**: así sabe el Deployment qué pods son suyos y el Service a qué pods enviar tráfico.
- **`readinessProbe`**: Kubernetes solo envía tráfico a un pod cuando `/health` responde bien.
- **`resources`**: cuánta CPU y memoria reserva y cuánta puede usar como máximo.
- **`secretKeyRef`**: la URL de la base de datos sale de un Secret, no del YAML.

Se aplica con `kubectl`, la herramienta de línea de comandos:

```bash
kubectl apply -f api.yaml        # crea o actualiza lo descrito en el archivo
kubectl get pods                 # lista los pods
kubectl logs <nombre-del-pod>    # ver los logs de un pod
kubectl describe pod <nombre>    # detalle y eventos (útil cuando algo falla)
```

Para desplegar una versión nueva, cambias `image: ...:1.5.0` y vuelves a hacer `apply`. Kubernetes hace una **actualización progresiva** (*rolling update*): levanta pods nuevos y apaga los viejos poco a poco, sin cortar el servicio.

## Probarlo en tu ordenador

No necesitas una nube para aprender:

- **Docker Desktop** trae un Kubernetes integrado que se activa en la configuración.
- **minikube** o **kind** crean un cluster local en minutos.

En la nube, se suele usar un servicio gestionado: **Amazon EKS**, **Google GKE** o **Azure AKS**, que se encargan de la parte difícil (el plano de control).

## ¿Lo necesitas?

Kubernetes es potentísimo, pero **complejo**: tiene una curva de aprendizaje larga y mantener un cluster requiere tiempo y conocimiento. Para la mayoría de proyectos pequeños y medianos **es demasiado**.

| Situación | Alternativa más sencilla |
| --- | --- |
| Una web o una API con tráfico normal | Vercel, Render, Railway, Fly.io |
| Contenedores sin gestionar servidores | AWS App Runner, Google Cloud Run, Azure Container Apps |
| Funciones que se ejecutan bajo demanda | AWS Lambda y similares |
| Varios servicios en un solo servidor | Docker Compose |

Kubernetes empieza a tener sentido con **muchos servicios**, **mucho tráfico**, **equipos de plataforma** dedicados o requisitos especiales de infraestructura.

Aun así, **entender sus conceptos** es muy útil: aparece en muchas ofertas de trabajo, en conversaciones técnicas y en empresas medianas y grandes.

## Errores comunes

- **Adoptarlo porque "lo usan las grandes"** sin tener sus problemas.
- **Secretos escritos directamente en el YAML** y subidos al repositorio.
- **No definir `resources`**: un pod sin límites puede consumir la memoria de todo el nodo.
- **No tener health checks**: Kubernetes envía tráfico a pods que todavía no están listos.
- **Usar la etiqueta `latest`** en las imágenes: no sabes qué versión está corriendo y los rollbacks se complican.

## Para profundizar

- En esta serie: **Docker Compose: levanta frontend, API y base de datos con un comando**, **Infraestructura como código** y **Logs en producción**.
- [Documentación oficial de Kubernetes (en español)](https://kubernetes.io/es/docs/home/)

En resumen: **Kubernetes** es un **orquestador de contenedores**: describes en YAML el **estado deseado** (cuántas copias, qué imagen, qué recursos) y él lo mantiene, reemplazando lo que falla y actualizando sin cortes. Sus piezas clave son **pods, deployments, services e ingress**. Es muy potente y muy complejo: aprende sus conceptos, pero para la mayoría de proyectos hay **alternativas más simples**.
