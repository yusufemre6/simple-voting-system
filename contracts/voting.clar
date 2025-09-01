;; Simple Voting System - MVP
;; - Single contract manages proposals and votes
;; - One-account-one-vote per proposal
;; - Time window (start .. end-1) using block-height
;; - Anyone can finalize after deadline; results are immutable

;; ------------------------------
;; Error codes (uint)
;; ------------------------------
(define-constant ERR-NOT-FOUND       u100)
(define-constant ERR-BAD-DURATION    u101)
(define-constant ERR-ENDED           u103)
(define-constant ERR-CLOSED          u104)
(define-constant ERR-ALREADY-VOTED   u105)
(define-constant ERR-NOT-ENDED       u107)

;; ------------------------------
;; State
;; ------------------------------
(define-data-var next-proposal-id uint u0)

(define-map proposals
  { id: uint }
  {
    title: (string-utf8 100),
    description: (string-utf8 500),
    author: principal,
    start: uint,
    end: uint,
    yes: uint,
    no: uint,
    closed: bool
  }
)

(define-map voted
  { id: uint, voter: principal }
  { seen: bool }
)

;; ------------------------------
;; Read-only helpers
;; ------------------------------
(define-read-only (get-proposal (proposal-id uint))
  (map-get? proposals { id: proposal-id })
)

(define-read-only (has-voted (proposal-id uint) (who principal))
  (match (map-get? voted { id: proposal-id, voter: who })
    entry (get seen entry)   ;; some -> already voted
    false                    ;; none -> not voted
  )
)

;; ------------------------------
;; Public functions
;; ------------------------------

;; Creates a new proposal.
;; - duration must be > 0
;; - start = current block-height
;; - end   = start + duration
;; Returns: (ok id) on success, (err code) on failure
(define-public (create-proposal
  (title (string-utf8 100))
  (description (string-utf8 500))
  (duration uint)
)
  (begin
    (if (<= duration u0)
      (err ERR-BAD-DURATION)
      (let (
            (id (var-get next-proposal-id))
            (start block-height)
            (end (+ block-height duration))
           )
        (map-set proposals
          { id: id }
          {
            title: title,
            description: description,
            author: tx-sender,
            start: start,
            end: end,
            yes: u0,
            no: u0,
            closed: false
          }
        )
        (var-set next-proposal-id (+ id u1))
        (ok id)
      )
    )
  )
)

;; Cast a yes/no vote on a proposal during its active window.
;; - choice = true  -> yes
;; - choice = false -> no
;; Fails if proposal not found, closed, ended, or voter already voted.
(define-public (vote (proposal-id uint) (choice bool))
  (let ((maybe (map-get? proposals { id: proposal-id })))
    (match maybe
      proposal
      (begin
        (if (get closed proposal)
          (err ERR-CLOSED)
          (if (>= block-height (get end proposal))
            (err ERR-ENDED)
            (match (map-get? voted { id: proposal-id, voter: tx-sender })
              existing (err ERR-ALREADY-VOTED)  ;; some -> already voted
              (begin                           ;; none -> first vote
                (map-set voted { id: proposal-id, voter: tx-sender } { seen: true })
                (let (
                      (new-yes (if choice (+ (get yes proposal) u1) (get yes proposal)))
                      (new-no  (if choice (get no proposal) (+ (get no proposal) u1)))
                     )
                  (map-set proposals
                    { id: proposal-id }
                    {
                      title: (get title proposal),
                      description: (get description proposal),
                      author: (get author proposal),
                      start: (get start proposal),
                      end: (get end proposal),
                      yes: new-yes,
                      no: new-no,
                      closed: (get closed proposal)
                    }
                  )
                  (ok true)
                )
              )
            )
          )
        )
      )
      (err ERR-NOT-FOUND)
    )
  )
)

;; Finalize a proposal after its end block-height.
;; - Idempotent: returns (ok false) if already closed; (ok true) if just closed now.
(define-public (finalize (proposal-id uint))
  (let ((maybe (map-get? proposals { id: proposal-id })))
    (match maybe
      proposal
      (if (>= block-height (get end proposal))
        (if (get closed proposal)
          (ok false) ;; already finalized
          (begin
            (map-set proposals
              { id: proposal-id }
              {
                title: (get title proposal),
                description: (get description proposal),
                author: (get author proposal),
                start: (get start proposal),
                end: (get end proposal),
                yes: (get yes proposal),
                no: (get no proposal),
                closed: true
              }
            )
            (ok true)
          )
        )
        (err ERR-NOT-ENDED)
      )
      (err ERR-NOT-FOUND)
    )
  )
)