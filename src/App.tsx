import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  Check,
  Compass,
  Heart,
  MousePointer2,
  PackageCheck,
  Plus,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react'
import {
  AmbientLight,
  Box3,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  ACESFilmicToneMapping,
} from 'three'
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js'
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

type Product = {
  id: string
  name: string
  subtitle: string
  price: number
  dimensions: string
  material: string
  model: string
  materials: string
  tag: string
  cardTone: string
}

const products: Product[] = [
  {
    id: 'golem',
    name: 'Голем-хранитель',
    subtitle: 'Тихий страж вашей книжной полки',
    price: 4900,
    dimensions: '18 × 12 × 10 см',
    material: 'PLA+ / матовый',
    model: 'golem.obj',
    materials: 'golem.mtl',
    tag: 'Бестселлер',
    cardTone: 'clay',
  },
  {
    id: 'mini',
    name: 'Голем-малыш',
    subtitle: 'Большой характер в небольшом формате',
    price: 3200,
    dimensions: '12 × 8 × 7 см',
    material: 'PLA+ / матовый',
    model: 'golem-mini.obj',
    materials: 'golem-mini.mtl',
    tag: 'Маленький тираж',
    cardTone: 'sage',
  },
  {
    id: 'artisan',
    name: 'Странник',
    subtitle: 'Персонаж для тех, кто любит истории',
    price: 5600,
    dimensions: '20 × 14 × 11 см',
    material: 'PLA+ / два цвета',
    model: 'artisan.obj',
    materials: 'artisan.mtl',
    tag: 'Новая форма',
    cardTone: 'lavender',
  },
]

const resins = [
  { name: 'Тёплая глина', value: '#b98361', className: 'resin-clay' },
  { name: 'Шалфей', value: '#82947a', className: 'resin-sage' },
  { name: 'Лавандовый', value: '#8a7cad', className: 'resin-lilac' },
  { name: 'Сливочный', value: '#ded3c0', className: 'resin-cream' },
]

const formatPrice = (price: number) =>
  `${new Intl.NumberFormat('ru-RU').format(price)} ₽`

const applyResinColor = (model: Group, resin: string) => {
  model.traverse((child) => {
    if (!(child instanceof Mesh)) return
    const modelMaterials = Array.isArray(child.material)
      ? child.material
      : [child.material]
    modelMaterials.forEach((material) => {
      if ('color' in material && !material.name.toLowerCase().includes('eye')) {
        material.color.set(resin)
      }
    })
  })
}

function ProductViewer({
  product,
  productIndex,
  selectedResin,
  autoRotate,
  onToggleRotate,
}: {
  product: Product
  productIndex: number
  selectedResin: string
  autoRotate: boolean
  onToggleRotate: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const modelRef = useRef<Group | null>(null)
  const selectedResinRef = useRef(selectedResin)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    selectedResinRef.current = selectedResin
    if (modelRef.current) applyResinColor(modelRef.current, selectedResin)
  }, [selectedResin])

  useEffect(() => {
    if (controlsRef.current) controlsRef.current.autoRotate = autoRotate
  }, [autoRotate])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let active = true
    let animationFrame = 0
    let model: Group | null = null
    modelRef.current = null
    const scene = new Scene()
    const camera = new PerspectiveCamera(35, 1, 0.1, 100)
    camera.position.set(4.6, 3.9, 6.5)

    const renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = SRGBColorSpace
    renderer.toneMapping = ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.14
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFSoftShadowMap

    const controls = new OrbitControls(camera, canvas)
    controls.enableDamping = true
    controls.dampingFactor = 0.055
    controls.minDistance = 3.4
    controls.maxDistance = 11
    controls.maxPolarAngle = Math.PI / 2.02
    controls.autoRotate = autoRotate
    controls.autoRotateSpeed = 1.25
    controls.target.set(0, 1.27, 0)
    controlsRef.current = controls

    scene.add(new AmbientLight(0xfff1de, 1.7))
    scene.add(new HemisphereLight(0xfaf1e5, 0x564744, 1.55))

    const keyLight = new DirectionalLight(0xffe6c8, 3.4)
    keyLight.position.set(4.2, 7, 5)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    scene.add(keyLight)

    const fillLight = new DirectionalLight(0xd7d8ff, 1.2)
    fillLight.position.set(-5, 3.5, -2.5)
    scene.add(fillLight)

    const rimLight = new DirectionalLight(0xffffff, 1.6)
    rimLight.position.set(1.5, 4, -5)
    scene.add(rimLight)

    const pedestal = new Mesh(
      new CylinderGeometry(1.3, 1.42, 0.2, 72),
      new MeshStandardMaterial({
        color: '#b7a792',
        roughness: 0.62,
        metalness: 0.12,
      }),
    )
    pedestal.position.y = -0.11
    pedestal.receiveShadow = true
    scene.add(pedestal)

    const floor = new Mesh(
      new PlaneGeometry(200, 200),
      new MeshStandardMaterial({
        color: '#393433',
        roughness: 0.92,
        metalness: 0,
      }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -0.22
    floor.receiveShadow = true
    scene.add(floor)

    const resizeObserver = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect
      if (width === 0 || height === 0) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    })
    resizeObserver.observe(canvas.parentElement ?? canvas)

    const render = () => {
      if (!active) return
      animationFrame = window.requestAnimationFrame(render)
      controls.update()
      renderer.render(scene, camera)
    }
    render()
    setStatus('loading')

    const modelPath = `${import.meta.env.BASE_URL}models/`
    const materialsLoader = new MTLLoader().setPath(modelPath)
    materialsLoader.load(
      product.materials,
      (materials) => {
        if (!active) return
        materials.preload()
        const objectLoader = new OBJLoader()
          .setPath(modelPath)
          .setMaterials(materials)
        objectLoader.load(
          product.model,
          (loadedModel) => {
            if (!active) return
            model = loadedModel

            const initialBounds = new Box3().setFromObject(model)
            const size = initialBounds.getSize(new Vector3())
            const targetHeight = product.id === 'mini' ? 2.65 : 3.15
            model.scale.setScalar(targetHeight / Math.max(size.x, size.y, size.z))

            const fittedBounds = new Box3().setFromObject(model)
            const center = fittedBounds.getCenter(new Vector3())
            model.position.x -= center.x
            model.position.y -= fittedBounds.min.y
            model.position.z -= center.z

            model.traverse((child) => {
              if (child instanceof Mesh) {
                child.castShadow = true
                child.receiveShadow = true
              }
            })
            applyResinColor(model, selectedResinRef.current)
            modelRef.current = model

            scene.add(model)
            controls.target.set(0, targetHeight * 0.43, 0)
            camera.position.set(targetHeight * 1.48, targetHeight * 1.24, targetHeight * 2.05)
            controls.update()
            controls.saveState()
            setStatus('ready')
          },
          undefined,
          (error) => {
            if (!active) return
            console.error(`Не удалось загрузить модель ${product.model}`, error)
            setStatus('error')
          },
        )
      },
      undefined,
      (error) => {
        if (!active) return
        console.error(`Не удалось загрузить материалы ${product.materials}`, error)
        setStatus('error')
      },
    )

    return () => {
      active = false
      window.cancelAnimationFrame(animationFrame)
      resizeObserver.disconnect()
      controls.dispose()
      controlsRef.current = null
      modelRef.current = null
      if (model) {
        model.traverse((child) => {
          if (child instanceof Mesh) {
            child.geometry.dispose()
            const modelMaterials = Array.isArray(child.material)
              ? child.material
              : [child.material]
            modelMaterials.forEach((material) => material.dispose())
          }
        })
      }
      pedestal.geometry.dispose()
      ;(pedestal.material as MeshStandardMaterial).dispose()
      floor.geometry.dispose()
      ;(floor.material as MeshStandardMaterial).dispose()
      renderer.dispose()
    }
  }, [product])

  const resetView = () => {
    const controls = controlsRef.current
    if (!controls) return
    controls.reset()
  }

  return (
    <div className="viewer-shell">
      <div className="viewer-topline">
        <span className="viewer-live"><span /> 3D-ПРОСМОТР</span>
        <span className="viewer-index">
          {String(productIndex).padStart(2, '0')} <span>/</span> {String(products.length).padStart(2, '0')}
        </span>
      </div>
      <div className="viewer-stage">
        <div className="stage-glow" />
        <div className="stage-label">
          <span className="stage-label-dot" />
          ФОРМА В РАЗМЕРЕ 1:1
        </div>
        <div className="model-loader" data-visible={status !== 'ready'}>
          {status === 'error' ? (
            <span>Не удалось загрузить модель. Проверьте файлы в public/models.</span>
          ) : (
            <><span className="loader-ring" /> Загружаем фигурку</>
          )}
        </div>
        <canvas
          ref={canvasRef}
          className="product-canvas"
          aria-label={`Интерактивная 3D-модель: ${product.name}`}
        />
        <div className="viewer-controls">
          <button type="button" onClick={resetView} aria-label="Сбросить вид камеры">
            <RotateCcw size={16} />
          </button>
          <span className="control-divider" />
          <span className="drag-hint"><MousePointer2 size={14} /> Потяните, чтобы вращать</span>
          <button
            type="button"
            className={autoRotate ? 'is-active' : ''}
            onClick={onToggleRotate}
            aria-label={autoRotate ? 'Остановить вращение модели' : 'Вращать модель автоматически'}
          >
            <RotateCw size={16} />
          </button>
        </div>
      </div>
      <div className="viewer-bottomline">
        <span><Compass size={15} /> Вращайте и рассматривайте со всех сторон</span>
        <span>OBJ <i /> MTL</span>
      </div>
    </div>
  )
}

function App() {
  const [selectedProductId, setSelectedProductId] = useState(products[0].id)
  const [selectedResin, setSelectedResin] = useState(resins[0].value)
  const [cartCount, setCartCount] = useState(0)
  const [autoRotate, setAutoRotate] = useState(true)
  const [addedToCart, setAddedToCart] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)
  const selectedProduct =
    products.find((product) => product.id === selectedProductId) ?? products[0]
  const productIndex = products.indexOf(selectedProduct) + 1

  const addToCart = () => {
    setCartCount((count) => count + 1)
    setAddedToCart(true)
    window.setTimeout(() => setAddedToCart(false), 1800)
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#" aria-label="Forma — главная">
          <span className="brand-mark"><span /><span /><span /></span>
          <span>forma<span className="brand-period">.</span></span>
        </a>
        <nav className="main-nav" aria-label="Основная навигация">
          <a className="nav-active" href="#catalog">Каталог</a>
          <a href="#about">О мастерской</a>
          <a href="#delivery">Доставка</a>
        </nav>
        <a className="cart-link" href="#catalog" aria-label={`Корзина, товаров: ${cartCount}`}>
          <ShoppingBag size={18} strokeWidth={1.7} />
          <span>Корзина</span>
          <span className="cart-count">{cartCount}</span>
        </a>
      </header>

      <section className="hero" id="catalog">
        <div className="product-info">
          <div className="eyebrow"><span /> 3D-ПЕЧАТЬ, КОТОРАЯ БЛИЖЕ</div>
          <h1>Фигурки<br />с <span>характером.</span></h1>
          <p className="hero-description">
            Маленькие герои для больших историй. Напечатаны в нашей мастерской — созданы, чтобы остаться с вами.
          </p>
          <div className="product-heading">
            <div>
              <span className="product-tag"><Sparkles size={13} /> {selectedProduct.tag}</span>
              <h2>{selectedProduct.name}</h2>
              <p>{selectedProduct.subtitle}</p>
            </div>
            <span className="product-price">{formatPrice(selectedProduct.price)}</span>
          </div>

          <div className="product-specs">
            <div><span>РАЗМЕР</span><strong>{selectedProduct.dimensions}</strong></div>
            <div><span>МАТЕРИАЛ</span><strong>{selectedProduct.material}</strong></div>
            <div><span>СРОК ПЕЧАТИ</span><strong>2–4 рабочих дня</strong></div>
          </div>

          <div className="resin-picker">
            <div className="picker-heading">
              <span>Выберите оттенок</span>
              <span className="selected-resin-name">
                {resins.find((resin) => resin.value === selectedResin)?.name}
              </span>
            </div>
            <div className="resin-options" role="group" aria-label="Цвет пластика">
              {resins.map((resin) => (
                <button
                  type="button"
                  key={resin.value}
                  className={`resin-swatch ${resin.className} ${selectedResin === resin.value ? 'selected' : ''}`}
                  onClick={() => setSelectedResin(resin.value)}
                  aria-label={resin.name}
                  aria-pressed={selectedResin === resin.value}
                >
                  {selectedResin === resin.value && <Check size={14} />}
                </button>
              ))}
            </div>
          </div>

          <div className="purchase-row">
            <button type="button" className={`add-button ${addedToCart ? 'added' : ''}`} onClick={addToCart}>
              {addedToCart ? <Check size={17} /> : <ShoppingBag size={17} />}
              {addedToCart ? 'Добавлено в корзину' : 'Добавить в корзину'}
              {!addedToCart && <ArrowRight size={17} />}
            </button>
            <button
              className={`favorite-button ${isFavorite ? 'is-favorite' : ''}`}
              type="button"
              aria-label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
              aria-pressed={isFavorite}
              onClick={() => setIsFavorite((favorite) => !favorite)}
            >
              <Heart size={19} />
            </button>
          </div>
          <div className="trust-note"><ShieldCheck size={15} /> Сделано вручную. Упаковано с заботой.</div>
        </div>

        <div className="showcase-column">
          <ProductViewer
            product={selectedProduct}
            productIndex={productIndex}
            selectedResin={selectedResin}
            autoRotate={autoRotate}
            onToggleRotate={() => setAutoRotate((rotating) => !rotating)}
          />
          <div className="showcase-note">
            <div className="note-icon"><PackageCheck size={17} /></div>
            <span><strong>Каждая фигурка — особенная</strong><br />Небольшие следы печати делают её по-настоящему вашей.</span>
            <ArrowDown className="note-arrow" size={16} />
          </div>
        </div>
      </section>

      <section className="collection-section" aria-labelledby="collection-title">
        <div className="collection-heading">
          <div>
            <span className="section-eyebrow">НЕБОЛЬШАЯ КОЛЛЕКЦИЯ</span>
            <h2 id="collection-title">Кто поселится у вас?</h2>
          </div>
          <span className="collection-count">0{products.length} ОБЪЕКТА</span>
        </div>
        <div className="product-grid">
          {products.map((product, index) => (
            <button
              type="button"
              key={product.id}
              className={`product-card ${selectedProductId === product.id ? 'active' : ''}`}
              onClick={() => setSelectedProductId(product.id)}
              aria-pressed={selectedProductId === product.id}
            >
              <span className={`card-art card-art-${product.cardTone}`}>
                <span className="card-art-orbit" />
                <span className={`card-figure card-figure-${index + 1}`}>
                  <span className="figure-head" />
                  <span className="figure-body" />
                </span>
                <span className="card-art-index">0{index + 1}</span>
              </span>
              <span className="card-copy">
                <span><strong>{product.name}</strong><small>{product.subtitle}</small></span>
                <span className="card-price">{formatPrice(product.price)} <Plus size={16} /></span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <footer className="site-footer" id="about">
        <a className="brand footer-brand" href="#" aria-label="Forma — наверх">
          <span className="brand-mark"><span /><span /><span /></span>
          <span>forma<span className="brand-period">.</span></span>
        </a>
        <span id="delivery">Маленькая мастерская. Большая любовь к деталям.</span>
        <span>Сделано с вниманием · 2026</span>
      </footer>
    </main>
  )
}

export default App
