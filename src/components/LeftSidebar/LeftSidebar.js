import { usePrices } from '@/contexts/PriceContext'
import { closestCenter, DndContext } from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Button, Col, Form, InputGroup, ListGroup, Row } from 'react-bootstrap'
import { HiMagnifyingGlass } from 'react-icons/hi2'
import { IoFilterOutline } from 'react-icons/io5'
import { MdDeleteOutline, MdOutlineLineStyle } from 'react-icons/md'
import { RxDotsHorizontal } from 'react-icons/rx'
import { SlGraph } from 'react-icons/sl'
import styles from './LeftSidebar.module.css'

function SortableItem({ item, isProfit }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: item.name })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    cursor: 'grab',
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <ListGroup.Item
        className={`${styles.tableRow} ${styles.hoverEffect} d-flex align-items-center text-center`}
      >
        <Row className="w-100">
          <Col className={styles.tableColumn}>{item.name}</Col>

          {/* Change */}
          <Col
            className={`${isProfit ? 'text-success' : 'text-danger'} ${
              styles.tableColumn
            } text-end ${styles.hoverEffectColumnBlock}`}
          >
            {isProfit ? `+${item.change}` : item.change}
          </Col>

          {/* Buy/Sell buttons on hover */}
          <Col
            className={`${isProfit ? 'text-success' : 'text-danger'} ${
              styles.tableColumn
            } text-end ${styles.hoverEffectColumnShow}`}
          >
            <Button
              variant="primary"
              className={`border-0 me-1 py-0 px-2 ${styles.hoverBtn}`}
            >
              B
            </Button>
            <Button
              variant="warning"
              className={`border-0 py-0 px-2 ${styles.hoverBtn}`}
            >
              S
            </Button>
          </Col>

          {/* Percent */}
          <Col
            className={`${isProfit ? 'text-success' : 'text-danger'} ${
              styles.tableColumn
            } text-end ${styles.hoverEffectColumnBlock}`}
          >
            {isProfit ? `+${item.percent}% ▲` : `${item.percent}% ▼`}
          </Col>

          {/* Graph buttons on hover */}
          <Col
            className={`${isProfit ? 'text-success' : 'text-danger'} ${
              styles.tableColumn
            } text-end ${styles.hoverEffectColumnShow}`}
          >
            <Button
              variant="light"
              className={`border-0 text-black me-1 py-0 px-1 ${styles.hoverBtn}`}
            >
              <MdOutlineLineStyle />
            </Button>
            <Button
              variant="light"
              className={`border-0 text-black py-0 px-1 ${styles.hoverBtn}`}
            >
              <SlGraph />
            </Button>
          </Col>

          {/* Price */}
          <Col
            className={`${isProfit ? 'text-success' : 'text-danger'} ${
              styles.tableColumn
            } text-end ${styles.hoverEffectColumnBlock}`}
          >
            ${item.price}
          </Col>

          {/* Action buttons on hover */}
          <Col
            className={`${isProfit ? 'text-success' : 'text-danger'} ${
              styles.tableColumn
            } text-end ${styles.hoverEffectColumnShow}`}
          >
            <Button
              variant="light"
              className={`border-0 text-black me-1 py-0 px-1 ${styles.hoverBtn}`}
            >
              <MdDeleteOutline />
            </Button>
            <Button
              variant="light"
              className={`border-0 text-black py-0 px-1 ${styles.hoverBtn}`}
            >
              <RxDotsHorizontal />
            </Button>
          </Col>
        </Row>
      </ListGroup.Item>
    </div>
  )
}

export default function LeftSidebar() {
  const { data, loading } = usePrices()
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')

  // Load saved order from localStorage
  useEffect(() => {
    if (data?.length) {
      const savedOrder = JSON.parse(
        localStorage.getItem('priceListOrder') || '[]'
      )
      if (savedOrder.length) {
        const ordered = savedOrder
          .map((id) => data.find((item) => item.name === id))
          .filter(Boolean)
        const newOnes = data.filter((d) => !savedOrder.includes(d.name))
        setItems([...ordered, ...newOnes])
      } else {
        setItems(data)
      }
    }
  }, [data])

  const handleDragEnd = useCallback(
    (event) => {
      const { active, over } = event
      if (!over || active.id === over.id) return
      const oldIndex = items.findIndex((i) => i.name === active.id)
      const newIndex = items.findIndex((i) => i.name === over.id)
      const newList = arrayMove(items, oldIndex, newIndex)
      setItems(newList)
      localStorage.setItem(
        'priceListOrder',
        JSON.stringify(newList.map((i) => i.name))
      )
    },
    [items]
  )

  // Filtered items for search
  const filteredItems = useMemo(() => {
    if (!search.trim()) return items
    return items.filter((item) =>
      item.name.toLowerCase().includes(search.toLowerCase())
    )
  }, [items, search])

  return (
    <Col className={`${styles.leftColumn} ${styles.leftColumnDisplay} pt-3`}>
      {/* Search */}
      <InputGroup className="mb-3">
        <InputGroup.Text className="rounded-0">
          <HiMagnifyingGlass />
        </InputGroup.Text>
        <Form.Control
          placeholder="Search eg: infy bse, nifty fut, index fund, etc"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <InputGroup.Text className="rounded-0">
          <IoFilterOutline />
        </InputGroup.Text>
      </InputGroup>

      <div className={styles.scrollContainer}>
        {/* Header */}
        <div className="fw-bold smallFontSize bg-light border p-2">
          <Row className="text-center">
            <Col>Token</Col>
            <Col>Change</Col>
            <Col>%</Col>
            <Col>Price</Col>
          </Row>
        </div>

        {/* Drag and Drop */}
        {loading ? (
          <div className="text-center p-2">Loading...</div>
        ) : (
          <DndContext
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={filteredItems.map((i) => i.name)}
              strategy={verticalListSortingStrategy}
            >
              <ListGroup variant="flush" className="mediumFontSize border">
                {filteredItems.map((item) => (
                  <SortableItem
                    key={item.name}
                    item={item}
                    isProfit={parseFloat(item.change) > 0}
                  />
                ))}
              </ListGroup>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </Col>
  )
}
