import { Link, Outlet } from 'react-router-dom';
import {useQuery, useMutation} from '@tanstack/react-query';
import {fetchEvent, deleteEvent, queryClient} from '../../utils/http.js';
import { useParams, useNavigate } from 'react-router-dom';
import {useState} from 'react';

import Header from '../Header.jsx';
import Modal from '../UI/Modal.jsx';

export default function EventDetails() {
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);

  const params = useParams();
  const eventId = params.id;
  const {data, isPending, isError, error} = useQuery({
    queryKey: ['event-details', eventId],
    queryFn: ({signal}) => fetchEvent({id:eventId, signal: signal}),
  });

  const {mutate, isPending: isDeletingEventPending, isError: isDeletingEventError, error: deletingEventError} 
  = useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] ,refetchType: 'none'});
      navigate('/events');

    }
  })

  const onDeleteHandler = () => {
    mutate({id: eventId});
  }

  function handleStopDelete(){
    setIsDeleting(false);
  }

  function onStartDeleteHandler() {
    setIsDeleting(true);
  }

  let content;
  if(isPending) {
    content = (
      <div id="event-details-content">
      <p>Loading event details...</p>
      </div>)
  }

  if(isError) {
    content = (
      <div id="event-details-content">
        <p className="error-text">{error.info?.message}</p>
      </div>);
  }

  if(data) {
    const formattedDate = new Date(data.date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  content = (
    <>

    {isDeleting &&
     <Modal onClose={handleStopDelete}>
      <p> Are you sure you want to delete this event?</p>
      <div className="form-actions">
       
        {isDeletingEventPending && <p>Deleting event...</p>}
        {!isDeletingEventPending && 
         <><button onClick={handleStopDelete} className='button-text'> Cancel</button>
        <button onClick={onDeleteHandler} className='button'> Delete</button></>
        }
       
      </div>
      {isDeletingEventError && <p className="error-text">{deletingEventError.info?.message}</p>}
     </Modal>
    }
    <header>
          <h1>{data.title}</h1>
          <nav>
            <button onClick={onStartDeleteHandler}>Delete</button>
            <Link to="edit">Edit</Link>
          </nav>
        </header>
        <div id="event-details-content">
          <img src={`http://localhost:3000/${data.image}`} alt={data.title} />
          <div id="event-details-info">
            <div>
              <p id="event-details-location">{data.location}</p>
              <time dateTime={`Todo-DateT$Todo-Time`}>{formattedDate} @ {data.time}</time>
            </div>
            <p id="event-details-description">{data.description}</p>
          </div>
        </div>
    </>
  );
  }


  return (
    <>
      <Outlet />
      <Header>
        <Link to="/events" className="nav-item">
          View all Events
        </Link>
      </Header>
      <article id="event-details">
        {content}
      </article>
    </>
  );
}
