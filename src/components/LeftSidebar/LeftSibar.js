import { usePrices } from '@/contexts/PriceContext'
import { useEffect, useState } from 'react'
import { Col, Form, InputGroup, ListGroup, Row } from 'react-bootstrap'
import { HiMagnifyingGlass } from 'react-icons/hi2'
import { IoFilterOutline } from 'react-icons/io5'
import styles from './LeftSidebar.module.css'

import { closestCenter, DndContext } from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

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
        className={`${styles.tableRow} d-flex align-items-center`}
      >
        <Row className="w-100">
          <Col className={styles.tableColumn}>{item.name}</Col>
          <Col
            className={`${isProfit ? 'text-success' : 'text-danger'} ${
              styles.tableColumn
            }`}
          >
            {isProfit ? `+${item.change}` : item.change}
          </Col>
          <Col
            className={`${isProfit ? 'text-success' : 'text-danger'} ${
              styles.tableColumn
            }`}
          >
            {isProfit ? `+${item.percent}% ▲` : `${item.percent}% ▼`}
          </Col>
          <Col
            className={`${isProfit ? 'text-success' : 'text-danger'} ${
              styles.tableColumn
            } text-end`}
          >
            ${item.price}
          </Col>
        </Row>
      </ListGroup.Item>
    </div>
  )
}

export default function LeftSidebar() {
  const { data, loading } = usePrices()
  const [items, setItems] = useState([])

  // Load saved order from localStorage
  useEffect(() => {
    if (data?.length) {
      const savedOrder = JSON.parse(
        localStorage.getItem('priceListOrder') || '[]'
      )

      if (savedOrder.length) {
        // Reorder API data according to saved order
        const ordered = savedOrder
          .map((id) => data.find((item) => item.name === id))
          .filter(Boolean)
        // Add any new tokens that weren’t in saved order
        const newOnes = data.filter((d) => !savedOrder.includes(d.name))
        setItems([...ordered, ...newOnes])
      } else {
        setItems(data)
      }
    }
  }, [data])

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (active.id !== over.id) {
      const oldIndex = items.findIndex((i) => i.name === active.id)
      const newIndex = items.findIndex((i) => i.name === over.id)
      const newList = arrayMove(items, oldIndex, newIndex)
      setItems(newList)
      // Save order only (not full data) to localStorage
      localStorage.setItem(
        'priceListOrder',
        JSON.stringify(newList.map((i) => i.name))
      )
    }
  }

  return (
    <Col className={`${styles.leftColumn} ${styles.leftColumnDisplay} pt-3`}>
      {/* Search */}
      <InputGroup className="mb-3">
        <InputGroup.Text className="rounded-0">
          <HiMagnifyingGlass />
        </InputGroup.Text>
        <Form.Control placeholder="Search eg: infy bse, nifty fut, index fund, etc" />
        <InputGroup.Text className="rounded-0">
          <IoFilterOutline />
        </InputGroup.Text>
      </InputGroup>

      <div className={styles.scrollContainer} style={{ overflowX: 'hidden' }}>
        {/* Header */}
        <div className="fw-bold smallFontSize bg-light border p-2">
          <Row>
            <Col>Token</Col>
            <Col>Change</Col>
            <Col>%</Col>
            <Col className="text-end">Price</Col>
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
              items={items.map((i) => i.name)}
              strategy={verticalListSortingStrategy}
            >
              <ListGroup variant="flush" className="mediumFontSize border">
                {items.map((item) => {
                  const isProfit = parseFloat(item.change) > 0
                  return (
                    <SortableItem
                      key={item.name}
                      item={item}
                      isProfit={isProfit}
                    />
                  )
                })}
              </ListGroup>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </Col>
  )
}
